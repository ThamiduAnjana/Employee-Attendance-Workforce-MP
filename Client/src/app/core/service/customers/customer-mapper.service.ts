import { Injectable } from '@angular/core';
import { Customer } from '../../../store/customers/customers.model';
import { LocalCustomer, CreateLocalCustomerRequest, UpdateLocalCustomerRequest } from '../../../store/customers/local-customer.model';

/**
 * Service to map between LocalAgent DTOs and frontend Customer model
 */
@Injectable({
  providedIn: 'root'
})
export class CustomerMapperService {

  /**
   * Map LocalAgent customer to frontend Customer model
   */
  toCustomer(localCustomer: LocalCustomer): Customer {
    // Split name into first/last name (LocalAgent uses single name field)
    const nameParts = localCustomer.name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    return {
      id: localCustomer.serverId.toString(),
      code: localCustomer.code,
      firstName,
      lastName,
      mobileNumber: localCustomer.phone || '',
      email: localCustomer.email,
      phone: localCustomer.phone,
      customerGroup: localCustomer.customerGroupName,
      status: localCustomer.isActive ? 'active' : 'inactive',
    };
  }

  /**
   * Map array of LocalAgent customers to frontend Customer array
   */
  toCustomers(localCustomers: LocalCustomer[]): Customer[] {
    return localCustomers.map(c => this.toCustomer(c));
  }

  /**
   * Map frontend Customer to LocalAgent CreateCustomerRequest
   */
  toCreateRequest(customer: Partial<Customer>): CreateLocalCustomerRequest {
    const name = [customer.firstName, customer.lastName].filter(Boolean).join(' ');
    return {
      code: customer.code || this.generateCustomerCode(),
      name: name || 'New Customer',
      phone: customer.mobileNumber || customer.phone,
      email: customer.email,
    };
  }

  /**
   * Map frontend Customer changes to LocalAgent UpdateCustomerRequest
   */
  toUpdateRequest(changes: Partial<Customer>): UpdateLocalCustomerRequest {
    const request: UpdateLocalCustomerRequest = {};

    if (changes.code !== undefined) request.code = changes.code;

    if (changes.firstName !== undefined || changes.lastName !== undefined) {
      const name = [changes.firstName, changes.lastName].filter(Boolean).join(' ');
      if (name) request.name = name;
    }

    if (changes.mobileNumber !== undefined) request.phone = changes.mobileNumber;
    else if (changes.phone !== undefined) request.phone = changes.phone;
    if (changes.email !== undefined) request.email = changes.email;
    if (changes.status !== undefined) request.isActive = changes.status === 'active';

    return request;
  }

  /**
   * Generate a unique customer code
   */
  private generateCustomerCode(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    return `CUST-${timestamp}`;
  }
}

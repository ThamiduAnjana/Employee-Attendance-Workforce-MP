import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ConfirmDialogService {

  confirmDelete(message: string = 'You want to delete this item?'): Promise<boolean> {
    return Swal.fire({
      title: 'Are you sure?',
      html: message,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#696969',
      confirmButtonText: 'Yes, Delete',
      // customClass: {
      //   popup: 'product-delete-modal'
      // },
    }).then(result => result.isConfirmed);
  }

}
import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { StockRequest, StockRequestFilters } from './stock-request.model';

export const StockRequestActions = createActionGroup({
  source: 'StockRequest',
  events: {
    'Load Stock Requests': props<{ page?: number; limit?: number }>(),
    'Load Stock Requests Success': props<{ requests: StockRequest[]; total: number }>(),
    'Load Stock Requests Failure': props<{ error: string }>(),

    'Load Stock Request': props<{ id: string }>(),
    'Load Stock Request Success': props<{ request: StockRequest }>(),
    'Load Stock Request Failure': props<{ error: string }>(),

    'Create Stock Request': props<{ request: Partial<StockRequest> }>(),
    'Create Stock Request Success': props<{ request: StockRequest }>(),
    'Create Stock Request Failure': props<{ error: string }>(),

    'Update Stock Request': props<{ id: string; changes: Partial<StockRequest> }>(),
    'Update Stock Request Success': props<{ request: StockRequest }>(),
    'Update Stock Request Failure': props<{ error: string }>(),

    'Approve Stock Request': props<{ id: string; approvedQtys: { [key: string]: number } }>(),
    'Approve Stock Request Success': props<{ request: StockRequest }>(),
    'Approve Stock Request Failure': props<{ error: string }>(),

    'Reject Stock Request': props<{ id: string; reason: string }>(),
    'Reject Stock Request Success': props<{ request: StockRequest }>(),
    'Reject Stock Request Failure': props<{ error: string }>(),

    'Delete Stock Request': props<{ id: string }>(),
    'Delete Stock Request Success': props<{ id: string }>(),
    'Delete Stock Request Failure': props<{ error: string }>(),

    'Set Filters': props<{ filters: StockRequestFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Stock Requests': props<{ query: string }>(),
    'Search Stock Requests Success': props<{ requests: StockRequest[] }>(),

    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    'Select Stock Request': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    'Clear Error': emptyProps(),
  },
});

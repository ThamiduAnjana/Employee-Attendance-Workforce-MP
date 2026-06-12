import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { StockTransfer, StockTransferFilters } from './stock-transfer.model';

export const StockTransferActions = createActionGroup({
  source: 'StockTransfer',
  events: {
    'Load Stock Transfers': props<{ page?: number; limit?: number }>(),
    'Load Stock Transfers Success': props<{ transfers: StockTransfer[]; total: number }>(),
    'Load Stock Transfers Failure': props<{ error: string }>(),

    'Load Stock Transfer': props<{ id: string }>(),
    'Load Stock Transfer Success': props<{ transfer: StockTransfer }>(),
    'Load Stock Transfer Failure': props<{ error: string }>(),

    'Create Stock Transfer': props<{ transfer: Partial<StockTransfer> }>(),
    'Create Stock Transfer Success': props<{ transfer: StockTransfer }>(),
    'Create Stock Transfer Failure': props<{ error: string }>(),

    'Update Stock Transfer': props<{ id: string; changes: Partial<StockTransfer> }>(),
    'Update Stock Transfer Success': props<{ transfer: StockTransfer }>(),
    'Update Stock Transfer Failure': props<{ error: string }>(),

    'Delete Stock Transfer': props<{ id: string }>(),
    'Delete Stock Transfer Success': props<{ id: string }>(),
    'Delete Stock Transfer Failure': props<{ error: string }>(),

    'Set Filters': props<{ filters: StockTransferFilters }>(),
    'Clear Filters': emptyProps(),
    'Search Stock Transfers': props<{ query: string }>(),
    'Search Stock Transfers Success': props<{ transfers: StockTransfer[] }>(),

    'Set Page': props<{ page: number }>(),
    'Set Page Size': props<{ pageSize: number }>(),

    'Select Stock Transfer': props<{ id: string }>(),
    'Clear Selection': emptyProps(),

    'Clear Error': emptyProps(),
  },
});

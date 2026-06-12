import { Component, ElementRef, Renderer2 } from '@angular/core';
import { NgxEditorModule } from 'ngx-editor';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BsDatepickerModule } from 'ngx-bootstrap/datepicker';
import { CommonCounter2Component } from '../../common/common-counter-2/common-counter-2.component';

@Component({
  selector: 'app-pos-8',
  templateUrl: './pos-8.component.html',
  styleUrls: ['./pos-8.component.scss'],
  imports: [NgxEditorModule, MatSelectModule, CommonModule, FormsModule, BsDatepickerModule, CommonCounter2Component]
})
export class Pos8Component {
  searchDataValue = '';
  showAdvancedSearch = false;
  advancedFilters: { category: string; sku: string; brand: string; minPrice: number | null; maxPrice: number | null } = {
    category: '',
    sku: '',
    brand: '',
    minPrice: null,
    maxPrice: null
  };

  // Invoice header fields
  selectedCustomerId: string | null = null;
  nextInvoiceNo = '';
  invoiceDate: Date = new Date();
  invoiceType: 'invoice' | 'transfer' | 'return' = 'invoice';
  pricingGroup = 'retail';
  pricingGroups = [
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'wholesale', label: 'Wholesale' },
    { value: 'retail', label: 'Retail' }
  ];
  saleRefId: string | null = null;
  returnBillNo = '';
  customerOptions: { id: string; name: string }[] = [
    { id: '1', name: 'John Doe' },
    { id: '2', name: 'Jane Smith' },
    { id: '3', name: 'Acme Corp' }
  ];
  saleRefOptions: { id: string; name: string }[] = [
    { id: '1', name: 'Ref 001' },
    { id: '2', name: 'Ref 002' }
  ];

  // Transaction totals (for POS summary section)
  subTotal = 450;
  discountPct = 11.3;
  creditVoucherAmount = '';
  roundOff = 0;
  amountTendered = 0;
  get discountDisplay(): string {
    return this.discountPct + '%';
  }
  get netAmount(): number {
    const voucher = parseFloat(this.creditVoucherAmount || '0') || 0;
    return this.subTotal - (this.subTotal * this.discountPct / 100) - voucher + this.roundOff;
  }
  get changeAmount(): number {
    const tendered = typeof this.amountTendered === 'number' ? this.amountTendered : parseFloat(String(this.amountTendered || '0')) || 0;
    return Math.max(0, tendered - this.netAmount);
  }

  onSearchChange(value: string): void {
    this.searchDataValue = value ?? '';
    // Optional: emit or call API for product search
  }

  toggleAdvancedSearch(): void {
    this.showAdvancedSearch = !this.showAdvancedSearch;
  }

  applyAdvancedSearch(): void {
    // Optional: apply advanced filters and refresh list
  }

  clearAdvancedSearch(): void {
    this.advancedFilters = { category: '', sku: '', brand: '', minPrice: null, maxPrice: null };
  }

  istab=true;
  istab2=false;
  istab3=false;
  istab4=false;
  istab5=false;
  istab6=false;
  istab7=false;
   constructor(
      private renderer: Renderer2, private el: ElementRef
    ){}
// PosSlider3:OwlOptions={
//   items: 6,
//       loop:false,
//       margin:8,
//       nav:false,
//       dots: false,
//       autoplay:false,
//       smartSpeed: 1000,
//       autoWidth:true,
//       responsive:{
//         0:{
//           items:2
//         },
//         500:{
//           items:6
//         },
//         768:{
//           items:6
//         },
//         991:{
//           items:5
//         },
//         1200:{
//           items:6
//         },
//         1400:{
//           items:6
//         }
//       }
// }
openTab():void{
  this.istab=true;
  this.istab2=false;
  this.istab3=false;
  this.istab4=false;
  this.istab5=false;
  this.istab6=false;
  this.istab7=false;
}
openTab2():void{
  this.istab2=true;
  this.istab=false;
  this.istab3=false;
  this.istab4=false;
  this.istab5=false;
  this.istab6=false;
  this.istab7=false;


}
openTab3():void{
  this.istab3=true;
  this.istab=false;
  this.istab2=false;
  this.istab4=false;
  this.istab5=false;
  this.istab6=false;
  this.istab7=false;
}
openTab4():void{
  this.istab4=true;
  this.istab=false;
  this.istab3=false;
  this.istab2=false;
  this.istab5=false;
  this.istab6=false;
  this.istab7=false;
}
openTab5():void{
  this.istab5=true;
  this.istab=false;
  this.istab3=false;
  this.istab4=false;
  this.istab2=false;
  this.istab6=false;
  this.istab7=false;
}
openTab6():void{
  this.istab6=true;
  this.istab=false;
  this.istab3=false;
  this.istab4=false;
  this.istab5=false;
  this.istab2=false;
  this.istab7=false;
}
openTab7():void{
  this.istab7=true;
  this.istab=false;
  this.istab3=false;
  this.istab4=false;
  this.istab5=false;
  this.istab2=false;
  this.istab6=false;
}

ngAfterViewInit(): void {
  const divElements: HTMLElement[] = Array.from(this.el.nativeElement.querySelectorAll('.product-info.card'));
const productList: HTMLElement | null = this.el.nativeElement.querySelector('.product-list.border-0.p-0');
const productList2: HTMLElement | null = this.el.nativeElement.querySelector('.empty-cart');

  const checkActiveElements = () => {
    const hasActive = divElements.some((el: HTMLElement) => el.classList.contains('active'));
    if (productList) {
      this.renderer.setStyle(productList, 'display', hasActive ? 'block' : 'none');
      if(productList2){
        this.renderer.setStyle(productList2, 'display',hasActive?'none':'flex')
      }
    }
  };
  divElements.forEach((divElement: HTMLElement) => {
    this.renderer.listen(divElement, 'click', () => {
      if (divElement.classList.contains('active')) {
        this.renderer.removeClass(divElement, 'active');
      } else {
        this.renderer.addClass(divElement, 'active');
      }
      checkActiveElements();
    });
  });
  checkActiveElements();
}
}

import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ToastersService {
  showSuccess(message: string, title: string = 'Success'): void {
    this.showToast(message, title, 'success');
  }

  showError(message: string, title: string = 'Error'): void {
    this.showToast(message, title, 'error');
  }

  showWarning(message: string, title: string = 'Warning'): void {
    this.showToast(message, title, 'warning');
  }

  showInfo(message: string, title: string = 'Info'): void {
    this.showToast(message, title, 'info');
  }

  private showToast(message: string, title: string, type: 'success' | 'error' | 'warning' | 'info'): void {
    // Create toast container if it doesn't exist
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
      `;
      document.body.appendChild(container);
    }

    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
      min-width: 300px;
      padding: 16px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      display: flex;
      flex-direction: column;
      gap: 4px;
      animation: slideIn 0.3s ease-out;
      ${this.getTypeStyles(type)}
    `;

    toast.innerHTML = `
      <strong style="font-size: 14px;">${title}</strong>
      <span style="font-size: 13px; opacity: 0.9;">${message}</span>
    `;

    container.appendChild(toast);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => toast.remove(), 300);
    }, 5000);

    // Add animations if not already present
    if (!document.getElementById('toast-styles')) {
      const style = document.createElement('style');
      style.id = 'toast-styles';
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  private getTypeStyles(type: 'success' | 'error' | 'warning' | 'info'): string {
    const styles = {
      success: 'background: #10b981; color: white;',
      error: 'background: #ef4444; color: white;',
      warning: 'background: #f59e0b; color: white;',
      info: 'background: #3b82f6; color: white;',
    };
    return styles[type];
  }
}

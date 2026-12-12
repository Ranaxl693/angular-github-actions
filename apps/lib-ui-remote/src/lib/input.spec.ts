import { TestBed } from '@angular/core/testing';
import { Input } from './input';

describe('Input', () => {
  it('renders its label, value and placeholder, and updates disabled state', async () => {
    const fixture = TestBed.createComponent(Input);
    fixture.componentRef.setInput('label', 'Note');
    fixture.componentRef.setInput('value', 'Hello');
    fixture.componentRef.setInput('placeholder', 'Type here');
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const field = host.querySelector('input')!;
    expect(host.querySelector('span')?.textContent).toBe('Note');
    expect(field.value).toBe('Hello');
    expect(field.placeholder).toBe('Type here');
    expect(field.disabled).toBe(false);
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    expect(field.disabled).toBe(true);
  });

  it('lets the native input event bubble to the host for consumers', async () => {
    const fixture = TestBed.createComponent(Input);
    fixture.componentRef.setInput('label', 'Note');
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    let received = '';
    host.addEventListener('input', (event) => (received = (event.target as HTMLInputElement).value));
    const field = host.querySelector('input')!;
    field.value = 'typed';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    expect(received).toBe('typed');
  });
});

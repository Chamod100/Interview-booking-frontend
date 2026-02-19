import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from './services/booking.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  // --- Variables ---
  slots: any[] = []; // UI එකේ පෙන්වන සම්පූර්ණ ලිස්ට් එක
  selectedDate: string = new Date().toISOString().split('T')[0];
  selectedSlot: any = null;
  today: Date = new Date();
  
  showSuccessModal: boolean = false;
  showModal: boolean = false;

  reg = { name: '', idNumber: '', email: '', contact: '', specialization: '' };
  fileName = '';
  detailData: any = {};
  detailSlot: any = {};

  adminSlot = { interviewerId: 2, startTime: '' };

  constructor(private bookingService: BookingService) { }

  ngOnInit() {
    this.onDateChange();
    setInterval(() => { this.today = new Date(); }, 30000); // සෑම තත්පර 30කටම වරක් වෙලාව Update කිරීම
  }

  // දවස මාරු කරන විට හෝ පේජ් එක Load වන විට ක්‍රියාත්මක වේ
  onDateChange() {
    this.selectedSlot = null;
    this.generateTimeSlots(); // මුලින්ම හිස් කාලසටහන හදනවා
    
    this.bookingService.getSlotsByDate(this.selectedDate).subscribe({
      next: (dbSlots: any[]) => {
        // ඩේටාබේස් එකේ තියෙන බුකින් විස්තර UI එකේ ලිස්ට් එකට එකතු කිරීම
        this.slots = this.slots.map(uiSlot => {
          const match = dbSlots.find(dbS => 
            new Date(dbS.startTime).getHours() === uiSlot.startTime.getHours() &&
            new Date(dbS.startTime).getMinutes() === uiSlot.startTime.getMinutes()
          );
          return match ? { ...match, startTime: new Date(match.startTime) } : uiSlot;
        });
      },
      error: (err: any) => console.error("Error:", err)
    });
  }

  // උදේ 8 සිට හවස 6 දක්වා ස්ලොට්ස් ජෙනරේට් කිරීම
  generateTimeSlots() {
    const tempSlots = [];
    const date = new Date(this.selectedDate);
    
    for (let hour = 8; hour < 18; hour++) {
      for (let min of [0, 30]) {
        const startTime = new Date(date);
        startTime.setHours(hour, min);
        
        tempSlots.push({
          id: null,
          startTime: startTime,
          booked: false,
          interviewerName: 'Not Assigned'
        });
      }
    }
    this.slots = tempSlots;
  }

  selectSlot(slot: any) {
    if (!slot.booked && !this.isExpired(slot.startTime)) {
      this.selectedSlot = slot;
    }
  }

  isExpired(startTime: Date): boolean {
    const now = new Date();
    return now.getTime() > startTime.getTime();
  }

  confirmBooking() {
    if (this.selectedSlot && this.reg.name && this.reg.email) {
      const bookingData = {
        ...this.reg,
        slotId: this.selectedSlot.id,
        startTime: this.selectedSlot.startTime
      };

      this.bookingService.bookNewCandidate(bookingData).subscribe({
        next: () => {
          this.showSuccessModal = true;
          this.onDateChange();
          this.clearForm();
        },
        error: (err: any) => alert(err.error || "Booking failed!")
      });
    }
  }

  viewDetails(slot: any) {
    this.detailSlot = slot;
    this.bookingService.getBookingDetails(slot.id).subscribe({
      next: (data: any) => {
        this.detailData = data;
        this.showModal = true;
      },
      error: (err: any) => console.error(err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    this.fileName = file ? file.name : '';
  }

  closeModal() {
    this.showModal = false;
    this.showSuccessModal = false;
  }

  clearForm() {
    this.reg = { name: '', idNumber: '', email: '', contact: '', specialization: '' };
    this.fileName = '';
    this.selectedSlot = null;
  }

  addNewSlot() {
    this.bookingService.createSlot(this.adminSlot).subscribe({
      next: () => {
        alert("Slot Created!");
        this.onDateChange();
      }
    });
  }
}
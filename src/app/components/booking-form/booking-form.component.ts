import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-booking-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './booking-form.component.html'
})
export class BookingFormComponent {
  @Output() bookingSuccess = new EventEmitter<void>();

  selectedDate: string = new Date().toISOString().split('T')[0];
  slots: any[] = [];
  selectedSlot: any = null;
  newName: string = '';
  newEmail: string = '';

  constructor(private bookingService: BookingService) {
    this.onDateChange();
  }

 onDateChange() {
  this.bookingService.getSlotsByDate(this.selectedDate).subscribe({
    next: (res) => {
      this.slots = res;
    },
    error: (err) => console.error("Could not load slots", err)
  });
}

isExpired(startTime: string): boolean {
  const now = new Date();
  const slotTime = new Date(startTime);
  return now > slotTime;
}

  confirmBooking() {
    const payload = {
      slotId: this.selectedSlot.id,
      candidateName: this.newName,
      candidateEmail: this.newEmail
    };

    this.bookingService.bookNewCandidate(payload).subscribe({
      next: () => {
        alert("Booking Confirmed! Email sent.");
        this.resetForm();
        this.bookingSuccess.emit();
        this.onDateChange();
      },
      error: (err) => alert(err.error || "Booking Failed!")
    });
  }

  resetForm() {
    this.newName = '';
    this.newEmail = '';
    this.selectedSlot = null;
  }

  selectSlot(s: any) {
  if (!s.booked && !this.isExpired(s.startTime)) {
    this.selectedSlot = s;
  } else {
    alert("This slot is not available for booking!");
  }
}
}
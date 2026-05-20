import { Component, signal, WritableSignal, ViewChild, ElementRef, AfterViewInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type Message = { id: number; role: 'user' | 'bot'; text: string; time: string; name?: string };

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrls: ['./chat.scss'],
})
export class Chat implements AfterViewInit {
  @ViewChild('chatHistory', { static: false }) chatHistory!: ElementRef<HTMLElement>;

  history = signal<Message[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  message: WritableSignal<string> = signal('');

  private nextId = 1;

  constructor() {
    // whenever history changes, try to scroll to bottom (after view exists)
    effect(() => {
      const h = this.history();
      // defer so DOM updates first
      setTimeout(() => this.scrollToBottom(), 0);
      return h;
    });
  }

  ngAfterViewInit(): void {
    // initial scroll
    setTimeout(() => this.scrollToBottom(), 0);
  }

  formatTime(ts: string) {
    try {
      const d = new Date(ts);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return ts;
    }
  }

  send() {
    const text = this.message();
    if (!text?.trim() || this.loading()) return;

    const now = new Date().toISOString();

    // add user message
    const userMsg: Message = { id: this.nextId++, role: 'user', text: text.trim(), time: now, name: 'You' };
    this.history.update(h => [...h, userMsg]);
    this.message.set('');

    // simulate bot reply
    this.loading.set(true);
    this.error.set(null);

    setTimeout(() => {
      const botMsg: Message = { id: this.nextId++, role: 'bot', text: 'I am a bot, and this is a simulated response.', time: new Date().toISOString(), name: 'Panda' };
      this.history.update(h => [...h, botMsg]);
      this.loading.set(false);
    }, 1000 + Math.random() * 900);
  }

  scrollToBottom() {
    try {
      const el = this.chatHistory?.nativeElement;
      if (!el) return;
      el.scrollTop = el.scrollHeight;
    } catch {
      // ignore
    }
  }

  // helper to seed or clear
  clear() {
    this.history.set([]);
    this.message.set('');
    this.loading.set(false);
    this.error.set(null);
  }
}

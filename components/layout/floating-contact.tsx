import { MessageCircle, Phone } from 'lucide-react';
import { waLink } from '@/lib/utils';

export function FloatingContact() {
  return (
    <div className="floating-contact">
      <a
        className="float-btn float-wa"
        href={waLink('Hello Zentora, I would like some help.')}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp Zentora"
        data-testid="link-floating-whatsapp"
      >
        <MessageCircle size={21} />
      </a>
      <a
        className="float-btn float-phone"
        href="tel:+254795974591"
        aria-label="Call Zentora"
        data-testid="link-floating-phone"
      >
        <Phone size={19} />
      </a>
    </div>
  );
}

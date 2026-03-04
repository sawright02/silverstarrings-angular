import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  HostListener,
  ElementRef,
  ViewChild,
  signal,
  computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface Ring {
  id: number;
  name: string;
  origin: string;
  material: string;
  size: string;
  description: string;
  badge?: string;
  badgeType?: 'new' | 'popular' | 'sold';
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  icon: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  location: string;
  stars: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit, AfterViewInit, OnDestroy {

  navScrolled = signal(false);
  mobileMenuOpen = signal(false);
  activeFilter = signal('all');
  formSubmitted = signal(false);
  formSubmitting = signal(false);

  contactForm = {
    name: '',
    email: '',
    ringSize: '',
    message: '',
    occasion: ''
  };

  rings: Ring[] = [
    {
      id: 1,
      name: 'The Meadowlark',
      origin: 'Oneida, 1962',
      material: 'Sterling Silver',
      size: '4–9',
      description: 'Delicate floral bowl detail wraps the finger in vintage elegance.',
      badge: 'Popular',
      badgeType: 'popular'
    },
    {
      id: 2,
      name: 'The Hearthstone',
      origin: 'Reed & Barton, 1948',
      material: 'Sterling Silver',
      size: '5–11',
      description: 'Bold Art Deco geometric pattern from a mid-century serving spoon.',
      badge: 'New',
      badgeType: 'new'
    },
    {
      id: 3,
      name: 'The Driftwood',
      origin: 'Gorham, 1930s',
      material: 'Sterling Silver',
      size: '4–10',
      description: 'Organic flowing lines inspired by nature\'s quiet symmetry.',
    },
    {
      id: 4,
      name: 'The Copperfield',
      origin: 'Tiffany & Co., 1920s',
      material: 'Sterling Silver',
      size: '6–12',
      description: 'A rare find — the bowl\'s ornate script becomes a striking ring face.',
      badge: 'Popular',
      badgeType: 'popular'
    },
    {
      id: 5,
      name: 'The Prairie Rose',
      origin: 'Wallace, 1955',
      material: 'Sterling Silver',
      size: '4–8',
      description: 'Gentle rose-motif handle twisted into a tender everyday ring.',
      badge: 'New',
      badgeType: 'new'
    },
    {
      id: 6,
      name: 'The Ironwood',
      origin: 'Community Silver, 1940s',
      material: 'Sterling Silver',
      size: '7–13',
      description: 'Strong, minimal lines with a wide band — built for the bold.',
    }
  ];

  filteredRings = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'all') return this.rings;
    if (filter === 'new') return this.rings.filter(r => r.badgeType === 'new');
    if (filter === 'popular') return this.rings.filter(r => r.badgeType === 'popular');
    return this.rings;
  });

  processSteps: ProcessStep[] = [
    {
      number: '01',
      title: 'Source',
      description: 'We hunt estate sales, antique shops, and family heirlooms for genuine sterling silver flatware — each piece with its own century of story.',
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z'
    },
    {
      number: '02',
      title: 'Shape',
      description: 'Each spoon is hand-bent using jeweler\'s mandrels and forming hammers — no heat, no shortcuts. The process preserves every original detail.',
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z'
    },
    {
      number: '03',
      title: 'Finish',
      description: 'Tumbled to a mirror polish or left with a brushed patina — your choice. Hallmarked, sized, and shipped in our signature linen pouch.',
      icon: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'
    }
  ];

  testimonials: Testimonial[] = [
    {
      quote: 'I wore my grandmother\'s soup spoon every day for 40 years. Silver Star turned it into a ring I\'ll wear for 40 more.',
      author: 'Margaret O.',
      location: 'Charleston, SC',
      stars: 5
    },
    {
      quote: 'The craftsmanship is extraordinary. Mine arrived perfectly sized and more beautiful than I imagined.',
      author: 'Tyler R.',
      location: 'Portland, OR',
      stars: 5
    },
    {
      quote: 'Ordered a custom piece from my late mother\'s silverware. I cried when I opened the box. Thank you.',
      author: 'Diane K.',
      location: 'Nashville, TN',
      stars: 5
    }
  ];

  activeTestimonial = signal(0);
  private testimonialInterval?: ReturnType<typeof setInterval>;
  private observer?: IntersectionObserver;

  navLinks = [
    { label: 'Story', target: 'story' },
    { label: 'Process', target: 'process' },
    { label: 'Collection', target: 'collection' },
    { label: 'Custom', target: 'custom' },
    { label: 'Contact', target: 'contact' }
  ];

  @HostListener('window:scroll')
  onScroll(): void {
    this.navScrolled.set(window.scrollY > 60);
  }

  ngOnInit(): void {
    this.startTestimonialCycle();
  }

  ngAfterViewInit(): void {
    this.initScrollObserver();
  }

  ngOnDestroy(): void {
    if (this.testimonialInterval) clearInterval(this.testimonialInterval);
    if (this.observer) this.observer.disconnect();
  }

  scrollTo(target: string): void {
    this.mobileMenuOpen.set(false);
    const el = document.getElementById(target);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  setFilter(filter: string): void {
    this.activeFilter.set(filter);
  }

  setTestimonial(index: number): void {
    this.activeTestimonial.set(index);
    this.restartTestimonialCycle();
  }

  prevTestimonial(): void {
    const prev = (this.activeTestimonial() - 1 + this.testimonials.length) % this.testimonials.length;
    this.activeTestimonial.set(prev);
    this.restartTestimonialCycle();
  }

  nextTestimonial(): void {
    const next = (this.activeTestimonial() + 1) % this.testimonials.length;
    this.activeTestimonial.set(next);
    this.restartTestimonialCycle();
  }

  private startTestimonialCycle(): void {
    this.testimonialInterval = setInterval(() => {
      const next = (this.activeTestimonial() + 1) % this.testimonials.length;
      this.activeTestimonial.set(next);
    }, 5000);
  }

  private restartTestimonialCycle(): void {
    if (this.testimonialInterval) clearInterval(this.testimonialInterval);
    this.startTestimonialCycle();
  }

  private initScrollObserver(): void {
    const options: IntersectionObserverInit = {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          this.observer?.unobserve(entry.target);
        }
      });
    }, options);

    const elements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger');
    elements.forEach(el => this.observer!.observe(el));
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }

  async submitForm(): Promise<void> {
    if (!this.contactForm.name || !this.contactForm.email || !this.contactForm.message) return;
    this.formSubmitting.set(true);
    await new Promise(resolve => setTimeout(resolve, 1800));
    this.formSubmitting.set(false);
    this.formSubmitted.set(true);
    this.contactForm = { name: '', email: '', ringSize: '', message: '', occasion: '' };
    setTimeout(() => this.formSubmitted.set(false), 6000);
  }

  starArray(n: number): number[] {
    return Array(n).fill(0);
  }

  currentYear = new Date().getFullYear();
}

import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Banknote, Building2, Check, Dumbbell, Landmark, Truck, Zap, Wand2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { randomTestAddress } from '../content/testUsers';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { DemoBanner } from '../components/ui/DemoBanner';
import { api, errorMessage } from '../lib/api';
import { mxn, shippingFor, type Delivery, type PaymentMethod } from '../lib/format';
import { useDocumentTitle } from '../lib/hooks';
import { cartSubtotal, useCart } from '../store/cart';
import { useAuth } from '../store/auth';
import { OrderSummary } from './Cart';
import { DELIVERY_LABEL, PAYMENT_LABEL } from './OrderConfirmation';

const MX_STATES = [
  'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua', 'Ciudad de México',
  'Coahuila', 'Colima', 'Durango', 'Estado de México', 'Guanajuato', 'Guerrero', 'Hidalgo', 'Jalisco', 'Michoacán',
  'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa',
  'Sonora', 'Tabasco', 'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
];

const shippingSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter the full name.').max(120),
  phone: z.string().trim().regex(/^[0-9+()\s-]{10,20}$/, 'Please enter a valid phone number (10 digits).'),
  street: z.string().trim().min(2, 'Please enter the street.').max(160),
  extNumber: z.string().trim().min(1, 'Please enter the number.').max(20),
  neighborhood: z.string().trim().min(2, 'Please enter the neighborhood.').max(120),
  city: z.string().trim().min(2, 'Please enter the city.').max(80),
  state: z.string().min(2, 'Please choose the state.'),
  zip: z.string().trim().regex(/^\d{5}$/, 'ZIP code must have 5 digits.'),
  notes: z.string().trim().max(300, 'Please keep notes under 300 characters.'),
});
type ShippingForm = z.infer<typeof shippingSchema>;

const STEPS = ['Shipping', 'Delivery', 'Payment', 'Review'];

const DELIVERY_OPTIONS: { id: Delivery; icon: typeof Truck; text: string }[] = [
  { id: 'standard', icon: Truck, text: '3 to 5 business days.' },
  { id: 'express', icon: Zap, text: '1 to 2 business days.' },
  { id: 'pickup_gym', icon: Dumbbell, text: 'Pick up at a partner gym in Monterrey. Always free.' },
];

const PAYMENT_OPTIONS: { id: PaymentMethod; icon: typeof Truck; text: string }[] = [
  { id: 'on_delivery', icon: Banknote, text: 'Pay when your order arrives.' },
  { id: 'bank_transfer', icon: Landmark, text: 'Get a reference to pay at your bank.' },
  { id: 'at_gym', icon: Building2, text: 'Pay at the front desk of a partner gym.' },
];

function Field({ id, label, error, children, className = '' }: { id: string; label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function OptionCards<T extends string>({
  name,
  value,
  onChange,
  options,
  labels,
  extra,
}: {
  name: string;
  value: T;
  onChange: (v: T) => void;
  options: { id: T; icon: typeof Truck; text: string }[];
  labels: Record<T, string>;
  extra?: (id: T) => ReactNode;
}) {
  return (
    <div className="grid gap-3">
      {options.map((o) => {
        const Icon = o.icon;
        const checked = value === o.id;
        return (
          <label
            key={o.id}
            className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-5 transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-orange-light ${
              checked ? 'border-orange bg-orange/10' : 'border-line bg-surface2 hover:border-orange/50'
            }`}
          >
            <input type="radio" name={name} value={o.id} checked={checked} onChange={() => onChange(o.id)} className="sr-only" />
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${checked ? 'bg-orange text-bg' : 'bg-bg text-orange'}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-display font-semibold">{labels[o.id]}</span>
              <span className="block text-sm text-muted">{o.text}</span>
            </span>
            {extra && <span className="text-sm font-semibold tabular-nums">{extra(o.id)}</span>}
            <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${checked ? 'border-orange bg-orange' : 'border-line'}`} aria-hidden="true">
              {checked && <Check className="h-3 w-3 text-bg" />}
            </span>
          </label>
        );
      })}
    </div>
  );
}

export default function Checkout() {
  useDocumentTitle('Checkout');
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [shippingData, setShippingData] = useState<ShippingForm | null>(null);
  const [delivery, setDelivery] = useState<Delivery>('standard');
  const [payment, setPayment] = useState<PaymentMethod>('on_delivery');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ShippingForm>({
    resolver: zodResolver(shippingSchema),
    defaultValues: { fullName: user?.name ?? '', phone: '', street: '', extNumber: '', neighborhood: '', city: 'Monterrey', state: 'Nuevo León', zip: '', notes: '' },
  });

  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal, delivery);

  if (items.length === 0) {
    return (
      <>
        <DemoBanner />
        <div className="container-x py-20 text-center">
          <h1 className="font-display text-4xl font-bold">Checkout</h1>
          <p className="mt-4 text-muted">Your cart is empty.</p>
          <Link to="/shop" className="btn-primary mt-8">
            Go to the shop
          </Link>
        </div>
      </>
    );
  }

  const go = (next: number) => {
    setDir(next > step ? 1 : -1);
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onShipping = (data: ShippingForm) => {
    setShippingData(data);
    go(1);
  };

  const confirm = async () => {
    if (!shippingData) return go(0);
    setSubmitting(true);
    setServerError(null);
    try {
      const res = await api<{ orderNumber: string }>('/orders', 'POST', {
        items: items.map((i) => ({ slug: i.slug, size: i.size, quantity: i.quantity })),
        shipping: shippingData,
        delivery,
        paymentMethod: payment,
      });
      clear();
      navigate(`/order/${res.orderNumber}`, { replace: true });
    } catch (e) {
      setServerError(errorMessage(e));
      setSubmitting(false);
    }
  };

  const err = (k: keyof ShippingForm) => errors[k]?.message;
  const aria = (k: keyof ShippingForm) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `co-${k}-err` : undefined });

  return (
    <>
      <DemoBanner />
      <div className="container-x pb-10 pt-10 sm:pt-14">
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Checkout</h1>

        {/* Stepper */}
        <ol className="mt-8 flex items-center gap-2 sm:gap-4" aria-label="Checkout steps">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 items-center gap-2 sm:gap-3" aria-current={i === step ? 'step' : undefined}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-display text-sm font-bold transition-colors ${
                  i < step ? 'border-orange bg-orange text-bg' : i === step ? 'border-orange text-orange' : 'border-line text-muted'
                }`}
              >
                {i < step ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </span>
              <span className={`hidden text-sm font-semibold sm:inline ${i === step ? 'text-ink' : 'text-muted'}`}>{s}</span>
              {i < STEPS.length - 1 && (
                <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <motion.span className="block h-full bg-orange" initial={false} animate={{ width: i < step ? '100%' : '0%' }} />
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="min-w-0">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.div
                key={step}
                custom={dir}
                initial={{ opacity: 0, x: 40 * dir }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 * dir }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                {step === 0 && (
                  <form onSubmit={handleSubmit(onShipping)} noValidate className="card p-6 sm:p-8">
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                      <h2 className="font-display text-2xl font-bold">1. Shipping data</h2>
                      <button
                        type="button"
                        onClick={() => reset(randomTestAddress(user?.name ?? ''))}
                        className="inline-flex items-center gap-2 rounded-full border border-orange/50 bg-orange/10 px-4 py-2 text-sm font-semibold text-orange-light transition-colors hover:bg-orange/20"
                      >
                        <Wand2 className="h-4 w-4" aria-hidden="true" /> Autofill test address
                      </button>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="co-fullName" label="Full name" error={err('fullName')} className="sm:col-span-2">
                        <input id="co-fullName" className="input" autoComplete="name" {...aria('fullName')} {...register('fullName')} />
                      </Field>
                      <Field id="co-phone" label="Phone" error={err('phone')}>
                        <input id="co-phone" type="tel" className="input" autoComplete="tel" placeholder="81 1234 5678" {...aria('phone')} {...register('phone')} />
                      </Field>
                      <Field id="co-zip" label="ZIP code" error={err('zip')}>
                        <input id="co-zip" inputMode="numeric" className="input" autoComplete="postal-code" placeholder="64000" {...aria('zip')} {...register('zip')} />
                      </Field>
                      <Field id="co-street" label="Street" error={err('street')}>
                        <input id="co-street" className="input" autoComplete="address-line1" {...aria('street')} {...register('street')} />
                      </Field>
                      <Field id="co-extNumber" label="Number" error={err('extNumber')}>
                        <input id="co-extNumber" className="input" {...aria('extNumber')} {...register('extNumber')} />
                      </Field>
                      <Field id="co-neighborhood" label="Neighborhood" error={err('neighborhood')} className="sm:col-span-2">
                        <input id="co-neighborhood" className="input" autoComplete="address-line2" {...aria('neighborhood')} {...register('neighborhood')} />
                      </Field>
                      <Field id="co-city" label="City" error={err('city')}>
                        <input id="co-city" className="input" autoComplete="address-level2" {...aria('city')} {...register('city')} />
                      </Field>
                      <Field id="co-state" label="State" error={err('state')}>
                        <select id="co-state" className="input" autoComplete="address-level1" {...aria('state')} {...register('state')}>
                          {MX_STATES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field id="co-notes" label="Delivery notes (optional)" error={err('notes')} className="sm:col-span-2">
                        <textarea id="co-notes" rows={3} className="input resize-y" placeholder="Gate code, references, best time to deliver" {...aria('notes')} {...register('notes')} />
                      </Field>
                    </div>
                    <div className="mt-8 flex justify-end">
                      <button type="submit" className="btn-primary">
                        Continue to delivery <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                )}

                {step === 1 && (
                  <fieldset className="card p-6 sm:p-8">
                    <legend className="sr-only">Delivery option</legend>
                    <h2 className="mb-6 font-display text-2xl font-bold" aria-hidden="true">
                      2. Delivery option
                    </h2>
                    <OptionCards
                      name="delivery"
                      value={delivery}
                      onChange={setDelivery}
                      options={DELIVERY_OPTIONS}
                      labels={DELIVERY_LABEL}
                      extra={(id) => {
                        const fee = shippingFor(subtotal, id);
                        return fee === 0 ? 'Free' : mxn(fee);
                      }}
                    />
                    <p className="mt-4 text-xs text-muted">Shipping is free over $3,000 MXN, otherwise $149 MXN.</p>
                    <div className="mt-8 flex justify-between gap-3">
                      <button type="button" className="btn-ghost" onClick={() => go(0)}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                      </button>
                      <button type="button" className="btn-primary" onClick={() => go(2)}>
                        Continue to payment <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </fieldset>
                )}

                {step === 2 && (
                  <fieldset className="card p-6 sm:p-8">
                    <legend className="sr-only">Payment method</legend>
                    <h2 className="mb-2 font-display text-2xl font-bold" aria-hidden="true">
                      3. Payment method
                    </h2>
                    <p className="mb-6 text-sm text-muted">No card details are ever requested. This is a simulated purchase.</p>
                    <OptionCards name="payment" value={payment} onChange={setPayment} options={PAYMENT_OPTIONS} labels={PAYMENT_LABEL} />
                    <div className="mt-8 flex justify-between gap-3">
                      <button type="button" className="btn-ghost" onClick={() => go(1)}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                      </button>
                      <button type="button" className="btn-primary" onClick={() => go(3)}>
                        Review order <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </fieldset>
                )}

                {step === 3 && shippingData && (
                  <div className="card p-6 sm:p-8">
                    <h2 className="mb-6 font-display text-2xl font-bold">4. Review and confirm</h2>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="rounded-xl border border-line bg-surface2 p-5 text-sm">
                        <div className="mb-2 flex items-center justify-between">
                          <h3 className="font-display font-semibold">Ship to</h3>
                          <button type="button" className="text-xs font-semibold text-orange-light hover:underline" onClick={() => go(0)}>
                            Edit
                          </button>
                        </div>
                        <p>{shippingData.fullName}</p>
                        <p className="text-muted">
                          {shippingData.street} {shippingData.extNumber}, {shippingData.neighborhood}
                          <br />
                          {shippingData.city}, {shippingData.state} {shippingData.zip}
                          <br />
                          {shippingData.phone}
                        </p>
                      </div>
                      <div className="rounded-xl border border-line bg-surface2 p-5 text-sm">
                        <div className="mb-2 flex items-center justify-between">
                          <h3 className="font-display font-semibold">Delivery and payment</h3>
                          <button type="button" className="text-xs font-semibold text-orange-light hover:underline" onClick={() => go(1)}>
                            Edit
                          </button>
                        </div>
                        <p>{DELIVERY_LABEL[delivery]}</p>
                        <p className="text-muted">{PAYMENT_LABEL[payment]}</p>
                      </div>
                    </div>
                    <ul className="mt-6 divide-y divide-line text-sm">
                      {items.map((i) => (
                        <li key={`${i.slug}-${i.size}`} className="flex justify-between gap-3 py-3">
                          <span>
                            {i.quantity} × {i.name}
                            {i.size && <span className="text-muted"> ({i.size})</span>}
                          </span>
                          <span className="tabular-nums">{mxn(i.priceMxn * i.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    {serverError && (
                      <p role="alert" className="mt-4 rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm text-[#FF8A8A]">
                        {serverError}
                      </p>
                    )}
                    <div className="mt-8 flex flex-wrap justify-between gap-3">
                      <button type="button" className="btn-ghost" onClick={() => go(2)}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                      </button>
                      <button type="button" className="btn-primary px-8" onClick={confirm} disabled={submitting}>
                        {submitting ? 'Placing order...' : `Confirm order · ${mxn(subtotal + shipping)}`}
                      </button>
                    </div>
                    <p className="mt-4 text-xs text-muted">Prices are checked again on our server. No payment is collected.</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <aside className="card h-fit p-6 lg:sticky lg:top-32" aria-label="Order summary">
            <h2 className="mb-5 font-display text-xl font-bold">Order summary</h2>
            <ul className="mb-5 space-y-2 text-sm">
              {items.map((i) => (
                <li key={`${i.slug}-${i.size}`} className="flex justify-between gap-3">
                  <span className="text-muted">
                    {i.quantity} × {i.name}
                  </span>
                  <span className="tabular-nums">{mxn(i.priceMxn * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <OrderSummary shipping={shipping} />
          </aside>
        </div>
      </div>
    </>
  );
}

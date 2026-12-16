"use client"; // Runs in the browser: shows errors and the "Sending…" state

// The inquiry form under the basket list. "Send inquiry" sends the fields and
// the basket (product ids + quantities) to the Server Action in app/basket/actions.ts,
// which checks everything and saves it.
import { useActionState, useEffect, useRef } from "react";
import { submitInquiry } from "@/app/basket/actions";
import FormField from "@/components/basket/FormField";
import { clearBasket } from "@/lib/basket";
import { COMMON_COUNTRIES, COUNTRIES } from "@/lib/countries";
import { HONEYPOT_FIELD, LIMITS } from "@/lib/inquiry-validation";
import type { BasketItem } from "@/types/basket";
import type { InquiryField, InquiryFormState, InquiryFormValues } from "@/types/inquiry";

type Props = {
  items: BasketItem[];
  onSent: (inquiryNumber: number | null) => void; // tells BasketView to show the thank-you message
};

const EMPTY_VALUES: InquiryFormValues = {
  name: "",
  company: "",
  country: "",
  phone: "",
  email: "",
  message: "",
};
const INITIAL_STATE: InquiryFormState = { status: "idle", values: EMPTY_VALUES };

const INPUT =
  "block w-full rounded border border-gray-300 dark:border-white/20 bg-white dark:bg-[#1c1a16] px-3 py-2 outline-none focus:border-gray-900 dark:focus:border-[#E8E2D0] aria-invalid:border-red-700 dark:aria-invalid:border-red-400";

const InquiryForm = ({ items, onSent }: Props) => {
  // useActionState runs the action when the form is sent, and gives us:
  //   state   = what the server sent back last (errors, or "sent")
  //   pending = true while it's sending
  const [state, formAction, pending] = useActionState(
    async (previous: InquiryFormState, formData: FormData) => {
      const result = await submitInquiry(previous, formData);
      if (result.status === "sent") {
        clearBasket();
        onSent(result.inquiryNumber);
      }
      return result;
    },
    INITIAL_STATE,
  );

  // Came here through "Inquire now" (/basket#send-inquiry)? Scroll to the form
  // and put the cursor in the Name field, so the buyer can start typing.
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.location.hash !== "#send-inquiry") return;
    sectionRef.current?.scrollIntoView({ block: "start" });
    // preventScroll: we already scrolled to the heading, don't jump again
    document.getElementById("inquiry-name")?.focus({ preventScroll: true });
  }, []);

  // After an error the server sends back what was typed. React empties the form
  // after sending, and then fills it again from these defaultValues.
  const values = state.status === "sent" ? EMPTY_VALUES : state.values;
  const errors = state.status === "error" ? state.fieldErrors : {};

  const unavailableNames =
    state.status === "error"
      ? items
          .filter((item) => state.unavailableProductIds.includes(item.productId))
          .map((item) => item.name)
      : [];

  // The props every input needs: name, id, error highlighting
  const fieldProps = (field: InquiryField) => ({
    id: `inquiry-${field}`,
    name: field,
    defaultValue: values[field],
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `inquiry-${field}-error` : undefined,
    className: INPUT,
  });

  return (
    // id="send-inquiry": "Inquire now" links to /basket#send-inquiry.
    // scroll-mt-28 keeps the heading below the fixed navbar when scrolled to.
    <section
      id="send-inquiry"
      ref={sectionRef}
      className="mt-12 scroll-mt-28"
      aria-labelledby="inquiry-heading"
    >
      <h2 id="inquiry-heading" className="text-3xl">
        Send your inquiry
      </h2>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
        We&apos;ll reply with prices and availability for the products above.
      </p>

      {/* noValidate: skip the browser's own pop-up messages, so every error
          looks the same (they all come from the server check) */}
      <form action={formAction} noValidate className="mt-6 space-y-5">
        {/* The basket: only ids and quantities. The server looks up the rest. */}
        <input
          type="hidden"
          name="items"
          value={JSON.stringify(
            items.map(({ productId, quantity }) => ({ productId, quantity })),
          )}
        />

        {/* Spam trap (honeypot): moved far off screen, so people never see it,
            and skipped by the Tab key and screen readers. Bots fill in every
            field, and then the server knows it's a bot.
            Not display:none: some bots skip fields that are hidden that way. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
          <input
            id={HONEYPOT_FIELD}
            name={HONEYPOT_FIELD}
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="inquiry-name" label="Your name" error={errors.name}>
            <input
              {...fieldProps("name")}
              type="text"
              autoComplete="name"
              maxLength={LIMITS.nameMax}
            />
          </FormField>

          <FormField id="inquiry-company" label="Company" optional error={errors.company}>
            <input
              {...fieldProps("company")}
              type="text"
              autoComplete="organization"
              maxLength={LIMITS.companyMax}
            />
          </FormField>

          <FormField id="inquiry-country" label="Country" error={errors.country}>
            {/* key: React only applies a <select>'s defaultValue when it is
                first drawn, so re-draw it when the value sent back changes */}
            <select key={values.country} {...fieldProps("country")} autoComplete="country-name">
              <option value="">Choose your country</option>
              {/* India at the top AND in its A–Z place, so it's found either way */}
              <optgroup label="Most common">
                {COMMON_COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </optgroup>
              <optgroup label="All countries (A–Z)">
                {COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </optgroup>
            </select>
          </FormField>

          <FormField id="inquiry-phone" label="Phone / WhatsApp" error={errors.phone}>
            <input
              {...fieldProps("phone")}
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              maxLength={LIMITS.phoneMax}
            />
          </FormField>
        </div>

        <FormField id="inquiry-email" label="Email" error={errors.email}>
          <input
            {...fieldProps("email")}
            type="email"
            autoComplete="email"
            maxLength={LIMITS.emailMax}
          />
        </FormField>

        <FormField id="inquiry-message" label="Message" optional error={errors.message}>
          <textarea
            {...fieldProps("message")}
            rows={4}
            maxLength={LIMITS.messageMax}
            placeholder="e.g. delivery city, when you need the goods, questions about samples"
          />
        </FormField>

        {state.status === "error" && state.formError && (
          <div
            role="alert"
            className="rounded border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-400/30 dark:bg-red-950/40 dark:text-red-300"
          >
            <p>{state.formError}</p>
            {unavailableNames.length > 0 && (
              <p className="mt-1 font-medium">{unavailableNames.join(", ")}</p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full sm:w-auto cursor-pointer rounded bg-gray-900 px-8 py-3 text-white hover:bg-gray-700 dark:bg-[#E8E2D0] dark:text-gray-900 dark:hover:bg-[#d6cfb9] disabled:cursor-wait disabled:opacity-60 transition-colors"
        >
          {pending ? "Sending…" : "Send inquiry"}
        </button>
      </form>
    </section>
  );
};

export default InquiryForm;

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronDown, Info } from "lucide-react";
import Button from "@/components/ui/Button";

export interface WatchOption {
  slug: string;
  label: string;
}

type Subject = "General enquiry" | "Product enquiry" | "Boutique visit";

interface FormState {
  name: string;
  email: string;
  phone: string;
  subject: Subject;
  watch: string;
  message: string;
  consent: boolean;
}

type FieldName = "name" | "email" | "phone" | "message" | "consent";
type Errors = Partial<Record<FieldName, string>>;

const SUBJECTS: Subject[] = ["General enquiry", "Product enquiry", "Boutique visit"];

function normalizeSubject(value: string): Subject {
  return (SUBJECTS as string[]).includes(value) ? (value as Subject) : "General enquiry";
}

function validate(values: FormState): Errors {
  const errors: Errors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Enter your full name (at least 2 characters).";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address, such as name@example.com.";
  }

  const digits = values.phone.replace(/\D/g, "");
  if (values.phone.trim() && (digits.length < 7 || digits.length > 15)) {
    errors.phone = "Enter a phone number with 7 to 15 digits, or leave it blank.";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Tell us a little more (at least 10 characters).";
  }

  if (!values.consent) {
    errors.consent = "Please confirm that you understand this is a demonstration form.";
  }

  return errors;
}

export default function EnquiryForm({
  watchOptions,
  initialWatchSlug = "",
  initialIntent = "General enquiry",
}: {
  watchOptions: WatchOption[];
  initialWatchSlug?: string;
  initialIntent?: string;
}) {
  const watchSlugIsValid = watchOptions.some((option) => option.slug === initialWatchSlug);

  const buildInitial = (): FormState => ({
    name: "",
    email: "",
    phone: "",
    subject: normalizeSubject(initialIntent),
    watch: watchSlugIsValid ? initialWatchSlug : "",
    message: "",
    consent: false,
  });

  const [values, setValues] = useState<FormState>(buildInitial);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<FormState | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      const field = key as FieldName;
      if (!(field in previous)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);

    const errorFields = Object.keys(nextErrors) as FieldName[];
    if (errorFields.length > 0) {
      const firstField = errorFields[0];
      window.requestAnimationFrame(() => {
        const field = formRef.current?.querySelector<HTMLElement>(
          `[name="${firstField}"]`
        );
        field?.focus();
      });
      return;
    }

    setSubmitted({ ...values });
  }

  function resetForm() {
    setValues(buildInitial());
    setErrors({});
    setSubmitted(null);
    window.requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus();
    });
  }

  const selectedWatch = submitted
    ? watchOptions.find((option) => option.slug === submitted.watch)
    : undefined;

  if (submitted) {
    return (
      <div className="enquiry-success">
        <p className="eyebrow">Demonstration only</p>
        <h2
          ref={successRef}
          tabIndex={-1}
          className="enquiry-success__title display"
        >
          YOUR ENQUIRY IS PREPARED — BUT NOT SENT.
        </h2>
        <p className="enquiry-success__lead">
          This showcase has no form backend or business inbox connected. Nothing
          was delivered or stored. In a live retailer site, this is where the
          enquiry would pass to the boutique team.
        </p>

        <dl className="enquiry-success__summary">
          <div>
            <dt>Name</dt>
            <dd>{submitted.name}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{submitted.email}</dd>
          </div>
          {submitted.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>{submitted.phone}</dd>
            </div>
          ) : null}
          <div>
            <dt>Subject</dt>
            <dd>{submitted.subject}</dd>
          </div>
          {selectedWatch ? (
            <div>
              <dt>Piece of interest</dt>
              <dd>{selectedWatch.label}</dd>
            </div>
          ) : null}
          <div>
            <dt>Message</dt>
            <dd className="enquiry-success__message">{submitted.message}</dd>
          </div>
        </dl>

        <div className="enquiry-success__next">
          <Info size={18} strokeWidth={1.4} aria-hidden="true" />
          <p>
            To make this form live, connect a form delivery service or the
            retailer&apos;s email endpoint. The field validation and confirmation
            state are already in place.
          </p>
        </div>

        <div className="enquiry-success__actions">
          <Button type="button" variant="dark" icon onClick={resetForm}>
            Write another enquiry
          </Button>
          <Link href="/watches" className="link-line">
            Back to the catalogue
            <ArrowUpRight size={14} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const errorList = Object.values(errors).filter(Boolean) as string[];

  return (
    <form
      ref={formRef}
      className="enquiry-form"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="enquiry-form-title"
    >
      <div className="enquiry-form__head">
        <p className="eyebrow">Enquiry form</p>
        <h2 id="enquiry-form-title" className="enquiry-form__title display">
          START A CONVERSATION.
        </h2>
        <p>
          Fields marked * are required. This form checks your details in the
          browser only. Nothing is sent or stored.
        </p>
      </div>

      {errorList.length > 0 ? (
        <div className="enquiry-form__errors" role="alert">
          <p>Please check the highlighted fields.</p>
          <ul>
            {errorList.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="field-row">
        <div className="field">
          <label htmlFor="enquiry-name">Full name *</label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={errors.name ? "true" : undefined}
            aria-describedby={errors.name ? "enquiry-name-error" : undefined}
            required
          />
          {errors.name ? (
            <p id="enquiry-name-error" className="field__error">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="enquiry-email">Email address *</label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={values.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "enquiry-email-error" : undefined}
            required
          />
          {errors.email ? (
            <p id="enquiry-email-error" className="field__error">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="enquiry-phone">Phone number (optional)</label>
          <input
            id="enquiry-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(event) => update("phone", event.target.value)}
            aria-invalid={errors.phone ? "true" : undefined}
            aria-describedby={errors.phone ? "enquiry-phone-error" : "enquiry-phone-hint"}
          />
          {errors.phone ? (
            <p id="enquiry-phone-error" className="field__error">
              {errors.phone}
            </p>
          ) : (
            <p id="enquiry-phone-hint" className="field__hint">
              Include the country code if you are outside India.
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="enquiry-subject">Subject *</label>
          <div className="field__select-wrap">
            <select
              id="enquiry-subject"
              name="subject"
              value={values.subject}
              onChange={(event) => update("subject", event.target.value as Subject)}
              required
            >
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
            <ChevronDown size={16} strokeWidth={1.4} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="field">
        <label htmlFor="enquiry-watch">Piece of interest (optional)</label>
        <div className="field__select-wrap">
          <select
            id="enquiry-watch"
            name="watch"
            value={values.watch}
            onChange={(event) => update("watch", event.target.value)}
          >
            <option value="">No specific piece</option>
            {watchOptions.map((option) => (
              <option key={option.slug} value={option.slug}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} strokeWidth={1.4} aria-hidden="true" />
        </div>
        <p className="field__hint">
          Choose a piece if your enquiry is about a specific watch. All options
          are illustrative sample entries.
        </p>
      </div>

      <div className="field">
        <label htmlFor="enquiry-message">Your message *</label>
        <textarea
          id="enquiry-message"
          name="message"
          rows={5}
          value={values.message}
          onChange={(event) => update("message", event.target.value)}
          placeholder="Tell us which piece you have in mind, or how we can help."
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={errors.message ? "enquiry-message-error" : undefined}
          required
        />
        {errors.message ? (
          <p id="enquiry-message-error" className="field__error">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="field field--consent">
        <label htmlFor="enquiry-consent" className="consent-label">
          <input
            id="enquiry-consent"
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(event) => update("consent", event.target.checked)}
            aria-invalid={errors.consent ? "true" : undefined}
            aria-describedby={errors.consent ? "enquiry-consent-error" : undefined}
            required
          />
          <span className="consent-label__box" aria-hidden="true">
            <Check size={12} strokeWidth={2.2} />
          </span>
          <span>
            I understand this is a demonstration form. My message will not be
            sent, stored or shared. *
          </span>
        </label>
        {errors.consent ? (
          <p id="enquiry-consent-error" className="field__error">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div className="enquiry-form__actions">
        <Button type="submit" variant="dark" icon>
          Prepare enquiry
        </Button>
        <p className="enquiry-form__privacy">
          No data leaves your browser. Nothing is stored.
        </p>
      </div>
    </form>
  );
}

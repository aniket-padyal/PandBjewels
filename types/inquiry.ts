// Types for inquiries (quote requests).
// They match the tables in supabase/sql/003_inquiry_tables.sql.

// Where an inquiry is in the owner's process (admin panel, Step 14)
export type InquiryStatus = "new" | "contacted" | "sample_sent" | "won" | "lost";

// One row of the `inquiries` table: who is asking
export type Inquiry = {
  id: number; // also the inquiry number shown to the buyer
  name: string;
  company: string | null;
  country: string;
  phone: string;
  email: string;
  message: string | null;
  status: InquiryStatus;
  owner_notes: string | null; // private, admin only (Step 14)
  created_at: string;
  updated_at: string | null; // when status or notes last changed; null = never
};

// One row of the `inquiry_items` table: one product in an inquiry.
// Name, code and prices are a COPY from the moment the inquiry was sent.
export type InquiryItem = {
  id: number;
  inquiry_id: number;
  product_id: number | null; // null if the product was deleted later
  product_name: string;
  product_code: string | null;
  quantity: number; // pieces
  price_min_paise: number | null;
  price_max_paise: number | null;
  contact_for_price: boolean;
  created_at: string;
};

// ---------- Admin panel (Step 14) ----------

// One row of the admin inquiry list
export type AdminInquiryRow = Pick<
  Inquiry,
  "id" | "name" | "company" | "country" | "status" | "created_at"
> & {
  itemCount: number; // how many different products were asked for
};

// The filters in the list page's web address, e.g. /admin/inquiries?status=new&q=priya
export type InquiryListFilters = {
  status: InquiryStatus | ""; // "" = all
  q: string; // search text
  country: string; // "" = all
  from: string; // "YYYY-MM-DD" (Indian time), "" = no start date (links from the stats page)
  to: string; // "YYYY-MM-DD", "" = no end date
  page: number; // 1, 2, 3…
};

// One inquiry with its products, for the details page
export type AdminInquiryDetails = Inquiry & {
  items: Pick<
    InquiryItem,
    | "id"
    | "product_id"
    | "product_name"
    | "product_code"
    | "quantity"
    | "price_min_paise"
    | "price_max_paise"
    | "contact_for_price"
  >[];
};

// What the server sends back after saving the status or the notes
export type InquiryUpdateState =
  | { status: "idle" }
  | { status: "saved" }
  | { status: "error"; message: string };

// ---------- The inquiry form ----------

// The fields the buyer fills in (the `name` of each form input)
export type InquiryField = "name" | "company" | "country" | "phone" | "email" | "message";

// What the buyer typed, as text. Sent back to the form after an error,
// so the fields stay filled in.
export type InquiryFormValues = Record<InquiryField, string>;

// What the server sends back to the form after "Send inquiry"
export type InquiryFormState =
  | { status: "idle"; values: InquiryFormValues }
  | {
      status: "error";
      values: InquiryFormValues;
      fieldErrors: Partial<Record<InquiryField, string>>; // message under a field
      formError: string | null; // message for the whole form
      unavailableProductIds: number[]; // products that are hidden or deleted now
    }
  // inquiryNumber is null when a spam bot was caught: it sees "Thank you"
  // too, but nothing was saved, so there is no number
  | { status: "sent"; inquiryNumber: number | null };

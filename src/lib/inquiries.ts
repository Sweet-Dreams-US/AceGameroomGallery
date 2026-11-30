/**
 * The one place quote requests are saved, used by the contact page and the
 * bottom form dock.
 *
 * NOT YET DELIVERED ANYWHERE: this keeps requests in the visitor's own
 * browser (localStorage), which only the demo admin panel reads. Before the
 * site takes real customers, send them to Ace (email, CRM, or a form
 * service) here, and both forms will use it.
 */

export interface InquiryInput {
  name: string
  email: string
  phone: string
  interest: string
  message: string
}

// Matches the admin dashboard's Inquiry shape so saved requests appear in /admin.
interface StoredInquiry {
  id: string
  name: string
  email: string
  phone: string | null
  message: string
  product_ids: string[]
  is_read: boolean
  is_archived: boolean
  created_at: string
  interest?: string
}

export function saveInquiry(input: InquiryInput) {
  const message =
    input.interest && input.interest !== "Not sure yet"
      ? `[Interested in: ${input.interest}]\n\n${input.message.trim()}`
      : input.message.trim()

  const inquiry: StoredInquiry = {
    id: `ace-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim() || null,
    message,
    product_ids: [],
    is_read: false,
    is_archived: false,
    created_at: new Date().toISOString(),
    interest: input.interest,
  }

  try {
    const raw = window.localStorage.getItem("ace-inquiries")
    const existing: StoredInquiry[] = raw ? JSON.parse(raw) : []
    existing.push(inquiry)
    window.localStorage.setItem("ace-inquiries", JSON.stringify(existing))
  } catch {
    // localStorage can be unavailable (private mode). The visitor still sees success.
  }
}

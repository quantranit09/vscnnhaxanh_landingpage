// ─── Google Ads Conversion Tracking ──────────────────────────────────────────
// Conversion ID  : AW-11498445959
// Phone Click    : AW-11498445959/gROpCJTu5pccEIe58eoq        ✅
// Form Submit    : AW-11498445959/8iHXCIDNlpYcEIe58eoq         ✅
// Zalo Click     : reuse PHONE_CLICK label (liên hệ trực tiếp) ✅
// GA4 events     : phone_click / zalo_click — tách riêng số gọi và số Zalo
// ──────────────────────────────────────────────────────────────────────────────

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

const GOOGLE_ADS_ID = "AW-11498445959";
const GA4_ID = "G-PSXK2E5C55";

export const CONVERSION = {
  PHONE_CLICK: `${GOOGLE_ADS_ID}/gROpCJTu5pccEIe58eoq`,
  FORM_SUBMIT: `${GOOGLE_ADS_ID}/8iHXCIDNlpYcEIe58eoq`,
  // Zalo click = liên hệ trực tiếp → reuse PHONE_CLICK label.
  // Nếu muốn tách riêng: tạo conversion action mới trong Google Ads
  // rồi paste label vào đây.
  ZALO_CLICK: `${GOOGLE_ADS_ID}/gROpCJTu5pccEIe58eoq`,
} as const;

export function fireConversion(sendTo: string) {
  if (typeof window === "undefined" || typeof window.gtag !== "function")
    return;
  window.gtag("event", "conversion", {
    send_to: sendTo,
    value: 1.0,
    currency: "VND",
  });
}

/** Gửi riêng vào GA4 (không gửi Google Ads) để phân biệt khách gọi và khách nhắn Zalo */
function trackContactClick(eventName: "phone_click" | "zalo_click") {
  window.gtag("event", eventName, {
    send_to: GA4_ID,
    page_path: window.location.pathname,
    transport_type: "beacon",
  });
}

const FORMSPREE_ID = "xbdpyjdg";

/**
 * Silently submit a Formspree lead when user clicks a phone link.
 * Fires-and-forgets — does NOT block navigation.
 */
export function submitPhoneLead(phoneNumber = "0934.997.265") {
  if (typeof window === "undefined") return;
  const data = new FormData();
  data.append("name", "Gọi điện trực tiếp");
  data.append("phone", phoneNumber);
  data.append(
    "message",
    `[AUTO] Khách bấm gọi từ landing page: ${window.location.href}`,
  );
  data.append("_source", "phone-click");
  // Best-effort POST — ignore errors to never break the call flow
  fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
    method: "POST",
    body: data,
    headers: { Accept: "application/json" },
  }).catch(() => {});
}

/** Fire khi user click số điện thoại, giữ nguyên callback chuyển hướng theo snippet của Google Ads */
export function trackPhoneClick(url?: string) {
  if (typeof window === "undefined") return false;

  let navigated = false;
  const navigate = () => {
    if (navigated) return;
    navigated = true;
    if (typeof url !== "undefined") {
      window.location.href = url;
    }
  };

  if (typeof window.gtag !== "function") {
    navigate();
    return false;
  }

  trackContactClick("phone_click");

  // Fallback: if Google doesn't fire event_callback within 1s, navigate anyway
  const fallback = window.setTimeout(navigate, 1000);

  window.gtag("event", "conversion", {
    send_to: CONVERSION.PHONE_CLICK,
    value: 1.0,
    currency: "VND",
    event_callback: () => {
      window.clearTimeout(fallback);
      navigate();
    },
  });

  return false;
}

/** Fire khi Formspree xác nhận form submit thành công — fire cả 2 actions */
export function trackFormSubmit() {
  fireConversion(CONVERSION.FORM_SUBMIT);
}

/** Fire khi user click nút Zalo (mở chat Zalo) */
export function trackZaloClick() {
  if (typeof window === "undefined" || typeof window.gtag !== "function")
    return;
  trackContactClick("zalo_click");
  window.gtag("event", "conversion", {
    send_to: CONVERSION.ZALO_CLICK,
    value: 1.0,
    currency: "VND",
  });
}

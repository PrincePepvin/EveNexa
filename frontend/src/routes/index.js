import Page_evenexa_homepage from '../pages/customer/evenexa_homepage.jsx';
import Page_evenexa_planning_mode_selection from '../pages/customer/evenexa_planning_mode_selection.jsx';
import Page_evenexa_customer_registration from '../pages/customer/evenexa_customer_registration.jsx';
import Page_evenexa_customer_login from '../pages/customer/evenexa_customer_login.jsx';
import Page_evenexa_forgot_reset_password from '../pages/customer/evenexa_forgot_reset_password.jsx';
import Page_evenexa_customer_dashboard from '../pages/customer/evenexa_customer_dashboard.jsx';
import Page_evenexa_event_category from '../pages/customer/evenexa_event_category.jsx';
import Page_evenexa_event_details from '../pages/customer/evenexa_event_details.jsx';
import Page_evenexa_customer_venue_details from '../pages/customer/evenexa_customer_venue_details.jsx';
import Page_evenexa_service_selection from '../pages/customer/evenexa_service_selection.jsx';
import Page_evenexa_food_catering_customization from '../pages/customer/evenexa_food_catering_customization.jsx';
import Page_evenexa_decoration_customization from '../pages/customer/evenexa_decoration_customization.jsx';
import Page_evenexa_lighting_customization from '../pages/customer/evenexa_lighting_customization.jsx';
import Page_evenexa_sound_system_customization from '../pages/customer/evenexa_sound_system_customization.jsx';
import Page_evenexa_ai_planning_assistant from '../pages/customer/evenexa_ai_planning_assistant.jsx';
import Page_evenexa_ai_planning_summary from '../pages/customer/evenexa_ai_planning_summary.jsx';
import Page_evenexa_shared_budget_summary from '../pages/customer/evenexa_shared_budget_summary.jsx';
import Page_evenexa_booking_review from '../pages/customer/evenexa_booking_review.jsx';
import Page_evenexa_booking_request_confirmation from '../pages/customer/evenexa_booking_request_confirmation.jsx';
import Page_evenexa_admin_quotation_display from '../pages/customer/evenexa_admin_quotation_display.jsx';
import Page_evenexa_payment from '../pages/customer/evenexa_payment.jsx';
import Page_evenexa_payment_receipt from '../pages/customer/evenexa_payment_receipt.jsx';
import Page_evenexa_booking_history from '../pages/customer/evenexa_booking_history.jsx';
import Page_evenexa_customer_profile_notifications from '../pages/customer/evenexa_customer_profile_notifications.jsx';
import Page_evenexa_customer_instructions from '../pages/customer/evenexa_customer_instructions.jsx';
import Page_evenexa_admin_login from '../pages/admin/evenexa_admin_login.jsx';
import Page_evenexa_admin_dashboard from '../pages/admin/evenexa_admin_dashboard.jsx';
import Page_evenexa_admin_calendar from '../pages/admin/evenexa_admin_calendar.jsx';
import Page_evenexa_admin_booking_management from '../pages/admin/evenexa_admin_booking_management.jsx';
import Page_evenexa_admin_customer_management from '../pages/admin/evenexa_admin_customer_management.jsx';
import Page_evenexa_admin_food_catering_management from '../pages/admin/evenexa_admin_food_catering_management.jsx';
import Page_evenexa_admin_decoration_management from '../pages/admin/evenexa_admin_decoration_management.jsx';
import Page_evenexa_admin_lighting_management from '../pages/admin/evenexa_admin_lighting_management.jsx';
import Page_evenexa_admin_sound_system_management from '../pages/admin/evenexa_admin_sound_system_management.jsx';
import Page_evenexa_admin_services_pricing from '../pages/admin/evenexa_admin_services_pricing.jsx';
import Page_evenexa_admin_quotations_management from '../pages/admin/evenexa_admin_quotations_management.jsx';
import Page_evenexa_admin_payments_management from '../pages/admin/evenexa_admin_payments_management.jsx';
import Page_evenexa_admin_reports_settings from '../pages/admin/evenexa_admin_reports_settings.jsx';

const pageById = {
evenexa_homepage: Page_evenexa_homepage,
evenexa_planning_mode_selection: Page_evenexa_planning_mode_selection,
evenexa_customer_registration: Page_evenexa_customer_registration,
evenexa_customer_login: Page_evenexa_customer_login,
evenexa_forgot_reset_password: Page_evenexa_forgot_reset_password,
evenexa_customer_dashboard: Page_evenexa_customer_dashboard,
evenexa_event_category: Page_evenexa_event_category,
evenexa_event_details: Page_evenexa_event_details,
evenexa_customer_venue_details: Page_evenexa_customer_venue_details,
evenexa_service_selection: Page_evenexa_service_selection,
evenexa_food_catering_customization: Page_evenexa_food_catering_customization,
evenexa_decoration_customization: Page_evenexa_decoration_customization,
evenexa_lighting_customization: Page_evenexa_lighting_customization,
evenexa_sound_system_customization: Page_evenexa_sound_system_customization,
evenexa_ai_planning_assistant: Page_evenexa_ai_planning_assistant,
evenexa_ai_planning_summary: Page_evenexa_ai_planning_summary,
evenexa_shared_budget_summary: Page_evenexa_shared_budget_summary,
evenexa_booking_review: Page_evenexa_booking_review,
evenexa_booking_request_confirmation: Page_evenexa_booking_request_confirmation,
evenexa_admin_quotation_display: Page_evenexa_admin_quotation_display,
evenexa_payment: Page_evenexa_payment,
evenexa_payment_receipt: Page_evenexa_payment_receipt,
evenexa_booking_history: Page_evenexa_booking_history,
evenexa_customer_profile_notifications: Page_evenexa_customer_profile_notifications,
evenexa_customer_instructions: Page_evenexa_customer_instructions,
evenexa_admin_login: Page_evenexa_admin_login,
evenexa_admin_dashboard: Page_evenexa_admin_dashboard,
evenexa_admin_calendar: Page_evenexa_admin_calendar,
evenexa_admin_booking_management: Page_evenexa_admin_booking_management,
evenexa_admin_customer_management: Page_evenexa_admin_customer_management,
evenexa_admin_food_catering_management: Page_evenexa_admin_food_catering_management,
evenexa_admin_decoration_management: Page_evenexa_admin_decoration_management,
evenexa_admin_lighting_management: Page_evenexa_admin_lighting_management,
evenexa_admin_sound_system_management: Page_evenexa_admin_sound_system_management,
evenexa_admin_services_pricing: Page_evenexa_admin_services_pricing,
evenexa_admin_quotations_management: Page_evenexa_admin_quotations_management,
evenexa_admin_payments_management: Page_evenexa_admin_payments_management,
evenexa_admin_reports_settings: Page_evenexa_admin_reports_settings,
};

export function resolveRoute(path, screens) {
  const screen = screens.find((item) => item.path === path) || screens[0];
  return { screen, Page: pageById[screen.id] };
}


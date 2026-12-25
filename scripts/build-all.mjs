import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scripts = [
  path.join(__dirname, "builders/build_clinical_screens.mjs"),
  path.join(__dirname, "builders/build_crm_commerce_screens.mjs"),
  path.join(__dirname, "builders/build_billing_screen.mjs"),
  path.join(__dirname, "builders/build_batch_screen.mjs"),
  path.join(__dirname, "builders/build_config_breeds_screen.mjs"),
  path.join(__dirname, "builders/build_hospital_screen.mjs"),
  path.join(__dirname, "builders/build_consultations_screen.mjs"),
  path.join(__dirname, "builders/build_grooming_screen.mjs"),
  path.join(__dirname, "builders/build_cash_screen.mjs"),
  path.join(__dirname, "builders/build_staff_screen.mjs"),
  path.join(__dirname, "builders/build_schedule_screen.mjs"),
  path.join(__dirname, "builders/build_rest_screen.mjs"),
  path.join(__dirname, "builders/build_services_screen.mjs"),
  path.join(__dirname, "builders/build_tariffs_screen.mjs"),
  path.join(__dirname, "builders/build_suppliers_screen.mjs"),
  path.join(__dirname, "builders/build_config_clinic_screen.mjs"),
  path.join(__dirname, "builders/build_config_users_screen.mjs"),
  path.join(__dirname, "builders/build_login_screen.mjs"),
  path.join(__dirname, "builders/build_config_notifications_screen.mjs"),
  path.join(__dirname, "builders/build_config_taxes_screen.mjs"),
  path.join(__dirname, "builders/build_config_app_screen.mjs"),
  path.join(__dirname, "builders/build_stock_screen.mjs"),
  path.join(__dirname, "builders/build_expenses_screen.mjs"),
  path.join(__dirname, "builders/build_reports_screen.mjs"),
  path.join(__dirname, "validate.mjs"),
];

for (const script of scripts) {
  execFileSync(process.execPath, [script], { stdio: "inherit" });
}

"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitFieldLead = exports.getReferralConfigCallable = exports.updateReferralConfig = void 0;
/**
 * DutyPe Cloud Functions (asia-south1). Every module owns the collections it writes; see each file's header.
 */
const admin = require("firebase-admin");
admin.initializeApp();
__exportStar(require("./profiles"), exports);
__exportStar(require("./jobs"), exports);
__exportStar(require("./applications"), exports);
__exportStar(require("./workers"), exports);
__exportStar(require("./instant"), exports);
__exportStar(require("./urgent"), exports);
__exportStar(require("./ratings"), exports);
__exportStar(require("./referrals"), exports);
__exportStar(require("./subscriptions"), exports);
__exportStar(require("./broadcast"), exports);
__exportStar(require("./scheduled-notifications"), exports);
var app_config_1 = require("./app-config");
Object.defineProperty(exports, "updateReferralConfig", { enumerable: true, get: function () { return app_config_1.updateReferralConfig; } });
Object.defineProperty(exports, "getReferralConfigCallable", { enumerable: true, get: function () { return app_config_1.getReferralConfigCallable; } });
__exportStar(require("./ai-job-parser"), exports);
__exportStar(require("./ai-hiring"), exports);
__exportStar(require("./dutype-ai"), exports);
__exportStar(require("./feedback"), exports);
__exportStar(require("./phone-login"), exports);
__exportStar(require("./whatsapp-messages"), exports);
var field_leads_1 = require("./field-leads");
Object.defineProperty(exports, "submitFieldLead", { enumerable: true, get: function () { return field_leads_1.submitFieldLead; } });
__exportStar(require("./whatsapp-webhook"), exports);
__exportStar(require("./aadhaar-vault"), exports);
__exportStar(require("./razorpay"), exports);
__exportStar(require("./job-portals-scraper"), exports);
//# sourceMappingURL=index.js.map
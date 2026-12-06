/**
 * EXIMIUS PROFORMA INVOICE GENERATOR
 * Pure Vanilla JavaScript Application (Zero Node.js dependency)
 */

(function () {
  'use strict';

  // Helper for today's date formatted as YYYY-MM-DD
  function getTodayDateString() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // Configuration for Logistics / Warehouse / Request Document Types (No Signatures)
  const LOGISTICS_DOC_CONFIGS = {
    "GOODS DISPATCH NOTE": {
      prefix: "EPEGD",
      editorTitle: "Goods Dispatch Note Editor",
      partyCardTitle: "Customer / Recipient Information",
      partyNameLabel: "Customer / Recipient Name :",
      detailsTitle: "Dispatch Details",
      introText: "The following goods have been dispatched as per the details below:",
      lastColHeader: "SERIAL NUMBERS",
      lastColProp: "serialNo",
      lastColEditorLabel: "Serial Numbers :",
      lastColPlaceholder: "e.g. ALPH-G3-26110019, ALPH-G3-26110020",
      fields: [
        { key: "dispatchFrom", label: "Dispatch From (Store)", placeholder: "e.g. Eximius Main Warehouse" },
        { key: "siteLocation", label: "Delivery / Site Location", placeholder: "e.g. Colombo 07 Project Site" },
        { key: "orderRef", label: "Order / PO Reference", placeholder: "e.g. EPEPO261206-01" },
        { key: "dispatchedBy", label: "Dispatched By", placeholder: "e.g. Storekeeper Name" },
        { key: "driverName", label: "Driver / Carrier Name", placeholder: "e.g. A. M. Sunil Fernando" },
        { key: "vehicleNo", label: "Vehicle Number", placeholder: "e.g. WP CAB-4821" },
        { key: "dispatchDate", label: "Dispatch Date", placeholder: "e.g. 06/12/2026" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Additional dispatch remarks" }
      ],
      defaultNote: "a) Goods should be inspected upon arrival at the site or store.\nb) Any discrepancy or transit damage must be reported within 24 hours.\nc) A copy of this Goods Dispatch Note must accompany the delivery."
    },
    "GOODS RECEIVE NOTE": {
      prefix: "EPEGR",
      editorTitle: "Goods Receive Note Editor",
      partyCardTitle: "Supplier / Vendor Information",
      partyNameLabel: "Supplier / Vendor Name :",
      detailsTitle: "Goods Receiving Details",
      introText: "The following goods have been received into our store/warehouse:",
      lastColHeader: "SERIAL NUMBERS",
      lastColProp: "serialNo",
      lastColEditorLabel: "Serial Numbers :",
      lastColPlaceholder: "e.g. ALPH-G3-26110019, ALPH-G3-26110020",
      fields: [
        { key: "poRef", label: "Purchase Order No", placeholder: "e.g. EPEPO261206-01" },
        { key: "supplierInvNo", label: "Supplier Invoice / DO No", placeholder: "e.g. INV-2026-884" },
        { key: "storeLocation", label: "Receiving Store / Warehouse", placeholder: "e.g. Eximius Main Warehouse" },
        { key: "receivedDate", label: "Received Date", placeholder: "e.g. 06/12/2026" },
        { key: "receivedBy", label: "Received & Inspected By", placeholder: "e.g. Warehouse Officer" },
        { key: "conditionStatus", label: "Inspection Status", placeholder: "e.g. Good Condition / Verified" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Shortages, damages, or inspection remarks" }
      ],
      defaultNote: "a) All items were physically counted and inspected upon receipt.\nb) Serial numbers recorded above are logged into warehouse inventory.\nc) Any damaged or short-supplied items are noted under Remarks."
    },
    "GOODS RETURNED NOTE": {
      prefix: "EPERN",
      editorTitle: "Goods Returned Note Editor",
      partyCardTitle: "Customer / Site / Party Information",
      partyNameLabel: "Returned From / Party Name :",
      detailsTitle: "Goods Return Details",
      introText: "The following goods have been returned and recorded as detailed below:",
      lastColHeader: "SERIAL NUMBERS",
      lastColProp: "serialNo",
      lastColEditorLabel: "Serial Numbers :",
      lastColPlaceholder: "e.g. ALPH-G3-26110019",
      fields: [
        { key: "origDispatchRef", label: "Original Dispatch / Inv Ref", placeholder: "e.g. EPEGD261206-01" },
        { key: "projectSite", label: "Project / Site Name", placeholder: "e.g. Kandy 50kW Project" },
        { key: "returnedBy", label: "Returned By", placeholder: "e.g. Site Engineer / Client" },
        { key: "returnStore", label: "Return Store / Location", placeholder: "e.g. Eximius Main Warehouse" },
        { key: "returnDate", label: "Return Date", placeholder: "e.g. 06/12/2026" },
        { key: "returnReason", label: "Reason for Return", placeholder: "e.g. Unused excess material / Faulty unit" },
        { key: "itemCondition", label: "Item Condition", placeholder: "e.g. Good / Resalable / Under Inspection" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Additional condition or return remarks" }
      ],
      defaultNote: "a) Returned goods have been inspected for physical condition and completeness.\nb) Faulty or damaged items are segregated for technical evaluation.\nc) Stock balances will be updated upon verification."
    },
    "GOODS TRANSFER NOTE": {
      prefix: "EPEGT",
      editorTitle: "Goods Transfer Note Editor",
      partyCardTitle: "Receiving Branch / Site Contact",
      partyNameLabel: "Recipient / Branch Name :",
      detailsTitle: "Stock Transfer Details",
      introText: "The following goods are transferred between locations as detailed below:",
      lastColHeader: "SERIAL NUMBERS",
      lastColProp: "serialNo",
      lastColEditorLabel: "Serial Numbers :",
      lastColPlaceholder: "e.g. ALPH-G3-26110019",
      fields: [
        { key: "transferFrom", label: "Transfer From (Source)", placeholder: "e.g. Colombo Main Store" },
        { key: "transferTo", label: "Transfer To (Destination)", placeholder: "e.g. Kandy Regional Store / Site" },
        { key: "transferReason", label: "Transfer Reason", placeholder: "e.g. Stock replenishment / Site allocation" },
        { key: "transferDate", label: "Transfer Date", placeholder: "e.g. 06/12/2026" },
        { key: "dispatchedBy", label: "Dispatched By", placeholder: "e.g. Storekeeper Name" },
        { key: "carrierName", label: "Transported / Carried By", placeholder: "e.g. Driver Name / Courier" },
        { key: "vehicleNo", label: "Vehicle Number", placeholder: "e.g. WP CAB-4821" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Additional transfer remarks" }
      ],
      defaultNote: "a) Both source and destination store records must be updated upon transfer.\nb) Receiving location should verify quantities and serial numbers on arrival.\nc) Report any transit variance immediately to inventory control."
    },
    "GOODS ISSUANCE NOTE": {
      prefix: "EPEGI",
      editorTitle: "Goods Issuance Note Editor",
      partyCardTitle: "Project / Department / Recipient Info",
      partyNameLabel: "Issued To (Client / Project) :",
      detailsTitle: "Goods Issuance Details",
      introText: "The following goods have been issued from the store for the specified project/department:",
      lastColHeader: "SERIAL NUMBERS",
      lastColProp: "serialNo",
      lastColEditorLabel: "Serial Numbers :",
      lastColPlaceholder: "e.g. ALPH-G3-26110019",
      fields: [
        { key: "mrRef", label: "Material Request Ref", placeholder: "e.g. EPEMR261206-01" },
        { key: "projectJob", label: "Project / Job Name", placeholder: "e.g. Negombo 30kW Solar Installation" },
        { key: "issuingStore", label: "Issuing Store", placeholder: "e.g. Eximius Main Warehouse" },
        { key: "department", label: "Department / Team", placeholder: "e.g. Installation & Commissioning" },
        { key: "issuedTo", label: "Issued To (Technician / Lead)", placeholder: "e.g. Mr. Ruwan Bandara" },
        { key: "issuedBy", label: "Issued By (Storekeeper)", placeholder: "e.g. Warehouse Officer" },
        { key: "issueDate", label: "Issue Date", placeholder: "e.g. 06/12/2026" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Additional issuance remarks" }
      ],
      defaultNote: "a) Issued materials are strictly for the assigned project or job reference above.\nb) Unused items must be returned to the store with a Goods Returned Note.\nc) Serialized equipment remains under project accountability until handover."
    },
    "MATERIAL REQUEST FORM": {
      prefix: "EPEMR",
      editorTitle: "Material Request Form Editor",
      partyCardTitle: "Project / Client / Site Information",
      partyNameLabel: "Client / Project Name :",
      detailsTitle: "Material Request Details",
      introText: "Please arrange to supply/issue the following materials as per the requirements below:",
      lastColHeader: "REMARKS",
      lastColProp: "remarks",
      lastColEditorLabel: "Remarks / Spec Note :",
      lastColPlaceholder: "e.g. Required for main inverter panel",
      fields: [
        { key: "projectSite", label: "Project / Site Name", placeholder: "e.g. Galle 100kW Commercial Solar" },
        { key: "department", label: "Department / Division", placeholder: "e.g. Engineering & Projects" },
        { key: "requestedBy", label: "Requested By", placeholder: "e.g. Project Engineer" },
        { key: "requiredDate", label: "Required By Date", placeholder: "e.g. 10/12/2026" },
        { key: "priority", label: "Priority Level", placeholder: "e.g. Normal / Urgent / Critical" },
        { key: "deliveryLocation", label: "Delivery / Site Location", placeholder: "e.g. Galle Project Site" },
        { key: "purpose", label: "Purpose / Justification", placeholder: "e.g. New installation Phase 1" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Additional material request remarks" }
      ],
      defaultNote: "a) Please check available warehouse stock prior to raising a Purchase Order.\nb) Urgent requests must include the Required By Date and project reference.\nc) Partial issuances should be noted against this Material Request Form."
    }
  };

  // Configuration for Priced Custom Document Types (BOQ, IOU / Debt Note - No Signatures)
  const PRICED_DOC_CONFIGS = {
    "BILL OF QUANTITY": {
      prefix: "EPEBQ",
      editorTitle: "Bill of Quantity Editor",
      partyCardTitle: "Client / Project Information",
      partyNameLabel: "Client / Company Name :",
      detailsTitle: "Bill of Quantities Details",
      introText: "Please find below the detailed Bill of Quantities (BOQ) for the proposed project/works:",
      itemLabel: "Item / Section",
      specLabel: "Description / Specification",
      colItemHeader: "Item",
      colSpecHeader: "Description / Specification",
      colRateHeader: "Unit Rate(Rs.)",
      colTotalHeader: "Amount (Rs.)",
      inlineRefPrefix: "Drawing / Spec Ref",
      inlineRefKey: "drawingRef",
      hasVat: true,
      hasPaidBalance: false,
      subTotalLabel: "Sub Total",
      totalLabel: "TOTAL",
      fields: [
        { key: "projectTitle", label: "Project Title", placeholder: "e.g. 50kW On-Grid Rooftop Solar PV System" },
        { key: "siteLocation", label: "Site / Project Location", placeholder: "e.g. Colombo 03" },
        { key: "systemScope", label: "System Capacity / Scope", placeholder: "e.g. 50 kWp Supply, Installation & Commissioning" },
        { key: "drawingRef", label: "Drawing / Spec Ref", placeholder: "e.g. DWG-EPE-2026-01" },
        { key: "preparedBy", label: "Prepared By", placeholder: "e.g. Engineering & Estimation Dept." },
        { key: "validity", label: "Validity Period", placeholder: "e.g. 14 Days" },
        { key: "remarks", label: "Remarks", type: "textarea", placeholder: "Additional BOQ assumptions or exclusions" }
      ],
      defaultNote: "a) Quantities listed above are estimated based on preliminary site survey and drawings.\nb) Actual billing will be based on measured/installed quantities upon project completion.\nc) All equipment specifications are subject to technical approval prior to procurement."
    }
  };

  function getLogisticsConfig(docType) {
    return LOGISTICS_DOC_CONFIGS[docType] || null;
  }

  function getPricedConfig(docType) {
    return PRICED_DOC_CONFIGS[docType] || null;
  }

  function getCustomDocConfig(docType) {
    return LOGISTICS_DOC_CONFIGS[docType] || PRICED_DOC_CONFIGS[docType] || null;
  }

  function ensureLogisticsBucket(docType) {
    if (!invoiceData.logistics || typeof invoiceData.logistics !== "object") {
      invoiceData.logistics = {};
    }
    const cfg = getCustomDocConfig(docType);
    if (!cfg) return {};
    if (!invoiceData.logistics[docType] || typeof invoiceData.logistics[docType] !== "object") {
      invoiceData.logistics[docType] = { note: cfg.defaultNote };
    }
    if (invoiceData.logistics[docType].note === undefined) {
      invoiceData.logistics[docType].note = cfg.defaultNote;
    }
    return invoiceData.logistics[docType];
  }

  // Convert number to LKR words (e.g. 50000 -> "Fifty Thousand Rupees Only")
  function numberToLkrWords(num) {
    const val = Number(num) || 0;
    if (val <= 0) return "";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
      "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    function convertChunk(n) {
      let str = "";
      if (n >= 100) {
        str += ones[Math.floor(n / 100)] + " Hundred";
        n %= 100;
        if (n > 0) str += " ";
      }
      if (n >= 20) {
        str += tens[Math.floor(n / 10)];
        n %= 10;
        if (n > 0) str += " " + ones[n];
      } else if (n > 0) {
        str += ones[n];
      }
      return str;
    }

    const whole = Math.floor(val);
    const cents = Math.round((val - whole) * 100);
    const scales = ["", "Thousand", "Million", "Billion"];
    let w = whole;
    let parts = [];
    let scaleIdx = 0;
    while (w > 0) {
      const chunk = w % 1000;
      if (chunk > 0) {
        const words = convertChunk(chunk);
        parts.unshift(scales[scaleIdx] ? `${words} ${scales[scaleIdx]}` : words);
      }
      w = Math.floor(w / 1000);
      scaleIdx++;
    }
    let result = (parts.length > 0 ? parts.join(" ") : "Zero") + " Rupees";
    if (cents > 0) {
      result += ` and ${convertChunk(cents)} Cents`;
    }
    return result + " Only";
  }

  // Auto Reference Number Generator (e.g. EPEPI261106-01, EPEQT261106-01, EPETI261106-01, EPEDN261117-01, EPEPO261117-01, EPEPR261117-01, EPEGD..., EPEBQ..., EPEIO...)
  function generateRefNumber(docType, dateVal, seq) {
    let prefix = "EPEPI";
    const customCfg = getCustomDocConfig(docType);
    if (customCfg) {
      prefix = customCfg.prefix;
    } else if (docType === "QUOTATION") {
      prefix = "EPEQT";
    } else if (docType === "TAX INVOICE") {
      prefix = "EPETI";
    } else if (docType === "DELIVERY NOTE") {
      prefix = "EPEDN";
    } else if (docType === "PURCHASE ORDER") {
      prefix = "EPEPO";
    } else if (docType === "PURCHASE RETURN") {
      prefix = "EPEPR";
    } else if (docType === "I OWE YOU / DEBT NOTE") {
      prefix = "EPEIO";
    }

    let dateCode = "261117";
    if (dateVal) {
      const parts = dateVal.split('-');
      if (parts.length === 3) {
        const yy = parts[0].slice(-2);
        const mm = parts[1].padStart(2, '0');
        const dd = parts[2].padStart(2, '0');
        dateCode = `${yy}${mm}${dd}`;
      }
    } else {
      const parts = getTodayDateString().split('-');
      dateCode = `${parts[0].slice(-2)}${parts[1]}${parts[2]}`;
    }

    const s = (seq !== undefined && seq !== null && String(seq).trim() !== "") ? String(seq).trim().replace(/^-+/, '') : "01";
    return `${prefix}${dateCode}-${s}`;
  }

  // Format 24h time HH:MM to 12h AM/PM
  function formatTime(tStr) {
    if (!tStr) return "";
    try {
      const parts = tStr.split(':');
      if (parts.length >= 2) {
        let h = parseInt(parts[0], 10);
        const m = parts[1];
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12;
        if (h === 0) h = 12;
        return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
      }
    } catch (e) { }
    return tStr;
  }

  // Preset Sample Data (can be loaded anytime via the "Sample Data" button)
  const sampleSolarInvoiceData = {
    docType: "PROFORMA INVOICE",
    meta: {
      refNo: "EPEPI261105-01",
      refSeq: "01",
      date: "2026-11-05",
      yourRef: "REQ-SL-2026-04"
    },
    customer: {
      name: "Green Horizon Energy Solutions (Pvt)",
      vatNo: "102938475-7000",
      address: "No. 45/2, Nawala Road, Nugegoda, Sri Lanka",
      phoneNo: "+94 77 345 6789",
      email: "procurement@greenhorizon.lk"
    },
    delivery: {
      collectorName: "A. M. Sunil Fernando",
      nicNumber: "198421004589 / B3491029",
      collectionDate: getTodayDateString(),
      collectionTime: "14:30",
      vehicleNo: "WP CAB-4821"
    },
    po: {
      refQuotation: "EPEQT0113",
      projectRef: "Nugegoda 20kW Rooftop Solar Project",
      remarks: "Please ensure warranty certificate and datasheet are attached.",
      contact01: "Mr. Kasun Perera (+94 77 234 5678)",
      contact02: "Mr. Nuwan Silva (+94 71 876 5432)",
      deliveryLocation: "Eximius Main Warehouse",
      deliveryAddress: "No. 45/2, Nawala Road, Nugegoda",
      deliveryDate: "Within 7 Days"
    },
    pr: {
      origRef: "EPEPO261105-01",
      grnRef: "GRN-2026-089",
      reason: "Defective unit observed during pre-commissioning test",
      action: "Replacement / Credit Note",
      remarks: "Unit packed in original box with all accessories.",
      contact: "Mr. Kasun Perera (+94 77 234 5678)",
      address: "No. 45/2, Nawala Road, Nugegoda",
      returnDate: getTodayDateString(),
      vehicle: "WP CAB-4821"
    },
    iou: {
      debtorName: "K. M. Ruwan Perera",
      debtorNic: "199124501892",
      debtorDept: "Engineering & Site Operations",
      debtorPhone: "+94 77 456 7890",
      reason: "Site petty cash & urgent transport advance",
      amountWords: "",
      repayDate: getTodayDateString(),
      paymentMethod: "Cash / Bank Transfer / Other",
      additionalNotes: "To be settled against approved site expense bills.",
      authName: "S. Jayawardena",
      authDesig: "Finance Manager",
      witnessName: "N. Silva",
      settlementDate: "",
      status: "Pending"
    },
    items: [
      {
        no: 1,
        item: "Three Phase Hybrid Inverter",
        model: "AlphaESS Smile-G3-T10-INV",
        desc: "AlphaESS Smile-G3-T10-INV 10kW Three Phase Hybrid Inverter with Smart Energy Management System",
        serialNo: "ALPH-G3-26110019",
        unit: "Nos",
        rate: 585000,
        qty: 1
      },
      {
        no: 2,
        item: "LiFePO4 Battery Module",
        model: "AlphaESS SMILE-G3-BAT-8.2P",
        desc: "AlphaESS SMILE-G3-BAT-8.2P High Voltage LiFePO4 Battery Module (8.2kWh, 90% DoD)",
        serialNo: "BAT-82P-26090144, BAT-82P-26090145",
        unit: "Nos",
        rate: 740000,
        qty: 2
      },
      {
        no: 3,
        item: "Commercial String Inverter",
        model: "SINENG SP-125K-H1",
        desc: "SINENG SP-125K-H1 125kW Commercial String Inverter 1500V DC with Smart IV Curve Diagnosis",
        serialNo: "SNG-SP125K-883201",
        unit: "Nos",
        rate: 1450000,
        qty: 1
      },
      {
        no: 4,
        item: "BoS & Surge Protection Kit",
        model: "BoS Kit (SPD & Isolators)",
        desc: "Complete DC Surge Protection, Type II SPD, DC Isolators and Balance of System (BoS) Kit",
        serialNo: "BOS-KIT-2026-90",
        unit: "Set",
        rate: 185000,
        qty: 1
      }
    ],
    financials: {
      currencySymbol: "",
      nbtEnabled: false,
      nbtRate: 2,
      vatEnabled: true,
      vatRate: 18,
      paid: 0
    }
  };

  // Default Clean Invoice Data (All user fields clear and fresh)
  const defaultInvoiceData = {
    docType: "PROFORMA INVOICE",
    meta: {
      refNo: generateRefNumber("PROFORMA INVOICE", getTodayDateString(), "01"),
      refSeq: "01",
      date: getTodayDateString(),
      yourRef: ""
    },
    customer: {
      name: "",
      vatNo: "",
      address: "",
      phoneNo: "",
      email: ""
    },
    delivery: {
      collectorName: "",
      nicNumber: "",
      collectionDate: "",
      collectionTime: "",
      vehicleNo: ""
    },
    po: {
      refQuotation: "",
      projectRef: "",
      remarks: "",
      contact01: "",
      contact02: "",
      deliveryLocation: "",
      deliveryAddress: "",
      deliveryDate: "",
      note: "a) A copy of purchase order should be submitted to the site or store with the delivery note (Dispatch Note).\nb) The Performa Invoice should be submitted to the account department when the order is completed for payment.\nc) 30 days credit facility required for the payment."
    },
    pr: {
      origRef: "",
      grnRef: "",
      reason: "",
      action: "Credit Note / Replacement",
      remarks: "",
      contact: "",
      address: "",
      returnDate: "",
      vehicle: "",
      note: "a) Please issue a Credit Note or replacement against this Purchase Return within 07 working days.\nb) A signed copy of this Purchase Return should be handed over with the returned goods/dispatch.\nc) All returned items are accompanied by original packaging, accessories, and warranty documentation where applicable."
    },
    iou: {
      debtorName: "",
      debtorNic: "",
      debtorDept: "",
      debtorPhone: "",
      reason: "",
      amountWords: "",
      repayDate: "",
      paymentMethod: "Cash / Bank Transfer / Other",
      additionalNotes: "",
      terms: "1. The debtor hereby acknowledges owing the net balance stated above and agrees to settle it on or before the due date.\n2. Partial or full repayments should be made against this IOU / Debt Note number.\n3. Official receipt or acknowledgment must be obtained upon final settlement.",
      authName: "",
      authDesig: "",
      witnessName: "",
      settlementDate: "",
      status: "Pending"
    },
    items: [
      {
        no: 1,
        item: "",
        model: "",
        desc: "",
        serialNo: "",
        remarks: "",
        unit: "Nos",
        rate: 0,
        qty: 1
      }
    ],
    logistics: {},
    financials: {
      currencySymbol: "", // Left blank or prefix if desired
      nbtEnabled: false,
      nbtRate: 2,
      vatEnabled: true,
      vatRate: 18,
      paid: 0
    },
    banks: [
      {
        enabled: true,
        accountName: "Eximius Power and Energy (Private) Limited",
        accountNo: "194010012587",
        bank: "Hatton National Bank",
        bankCode: "7083",
        branch: "Kolonnawa Branch",
        branchCode: "104",
        swiftCode: "HBLILKLXXXX"
      },
      {
        enabled: true,
        accountName: "Eximius Power and Energy (Private) Limited",
        accountNo: "100060024944",
        bank: "Nations Trust Bank",
        bankCode: "7162",
        branch: "Union Place Branch",
        branchCode: "006",
        swiftCode: "NTBCLKLLXXXX"
      },
      {
        enabled: true,
        accountName: "Eximius Power and Energy (Private) Limited",
        accountNo: "1000681145",
        bank: "Commercial Bank",
        bankCode: "7056",
        branch: "Kotahena Branch",
        branchCode: "012",
        swiftCode: "CCEYLKLX"
      }
    ],
    terms: {
      validity: "07 Days",
      delivery: "6-8 Weeks",
      paymentTerms: "50% on Order Confirmation and 50% Prior to Delivery",
      warranty: "10 Years Manufacturer's Product Warranty for Solar PV Inverters",
      note: "All the prices are subject to change based on current tax rates and dollar fluctuations"
    },
    settings: {
      showBackground: true,
      bgImagePath: "assets/background.jpg",
      showHeaderBrand: true,
      showFooterBrand: true
    },
    branding: {
      mainLogo: "assets/logo.svg",
      alphaessLogo: "assets/alphaess.png",
      sinengLogo: "assets/sineng.png"
    }
  };

  // State
  let invoiceData = JSON.parse(JSON.stringify(defaultInvoiceData));
  let currentZoom = 0.9; // 90% default preview fit

  // Storage Key
  const STORAGE_KEY = "eximius_proforma_invoice_data";

  // Init App
  function init() {
    loadSavedData();
    renderForm();
    updateCalculationsAndPreview();
    setupEventListeners();
    applyZoom();
  }

  // Load from localStorage if present
  function loadSavedData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        invoiceData = Object.assign({}, defaultInvoiceData, parsed);
        invoiceData.settings = Object.assign({}, defaultInvoiceData.settings, parsed.settings || {});
        if (!invoiceData.docType || invoiceData.docType === "DELIVERY ORDER") {
          invoiceData.docType = "PROFORMA INVOICE";
        }
        if (!invoiceData.meta) invoiceData.meta = Object.assign({}, defaultInvoiceData.meta);
        if (!invoiceData.meta.refSeq) invoiceData.meta.refSeq = "01";
        if (!invoiceData.meta.date) invoiceData.meta.date = getTodayDateString();
        if (invoiceData.meta.refNo && invoiceData.meta.refNo.startsWith("EPEDO")) {
          invoiceData.meta.refNo = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
        }

        // Clear legacy sample customer data if present in localStorage
        if (invoiceData.customer && (
          invoiceData.customer.name === "Green Horizon Energy Solutions (Pvt)" ||
          invoiceData.customer.name === "Green Horizon Energy Solutions (Pvt) Ltd" ||
          invoiceData.customer.vatNo === "102938475-7000"
        )) {
          invoiceData.customer = { name: "", vatNo: "", address: "", phoneNo: "", email: "" };
        }

        // Clear legacy sample items if present in localStorage
        if (invoiceData.items && invoiceData.items.length > 0 &&
          invoiceData.items[0].desc && invoiceData.items[0].desc.includes("AlphaESS Smile-G3-T10-INV")) {
          invoiceData.items = [
            { no: 1, desc: "", unit: "Nos", rate: 0, qty: 1 }
          ];
        }

        // Clear legacy sample reference if present
        if (invoiceData.meta && invoiceData.meta.yourRef === "REQ-SL-2026-04") {
          invoiceData.meta.yourRef = "";
        }

        // Ensure auto reference number is present and updated
        if (!invoiceData.meta.refNo || invoiceData.meta.refNo === "EPE/PI/2026/089" || invoiceData.meta.refNo === "EPEPI261105-01") {
          invoiceData.meta.refNo = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
        }

        // Migrate quotation reference prefix from old EPEQI to EPEQT
        if (invoiceData.meta && invoiceData.meta.refNo && invoiceData.meta.refNo.startsWith("EPEQI")) {
          invoiceData.meta.refNo = invoiceData.meta.refNo.replace(/^EPEQI/, "EPEQT");
        }

        // Migrate legacy banks object {bank1, bank2, bank3} to array
        if (invoiceData.banks && !Array.isArray(invoiceData.banks)) {
          const bObj = invoiceData.banks;
          invoiceData.banks = [];
          ['bank1', 'bank2', 'bank3'].forEach(k => {
            if (bObj[k]) {
              invoiceData.banks.push({
                enabled: bObj[k].enabled !== false,
                accountName: bObj[k].accountName || "Eximius Power and Energy (Private) Limited",
                accountNo: bObj[k].accountNo || "",
                bank: bObj[k].bank || "",
                bankCode: bObj[k].bankCode || "",
                branch: bObj[k].branch || "",
                branchCode: bObj[k].branchCode || "",
                swiftCode: bObj[k].swiftCode || ""
              });
            }
          });
        }
        if (!Array.isArray(invoiceData.banks) || invoiceData.banks.length === 0) {
          invoiceData.banks = JSON.parse(JSON.stringify(defaultInvoiceData.banks));
        }

        // Ensure standard bank account numbers are populated if previously empty
        if (Array.isArray(invoiceData.banks)) {
          invoiceData.banks.forEach(b => {
            const bName = (b.bank || '').toLowerCase();
            if (bName.includes("commercial") || bName.includes("combank")) {
              if (!b.accountNo || b.accountNo.trim() === "") b.accountNo = "1000681145";
            }
            if (bName.includes("hatton") || bName.includes("hnb")) {
              if (!b.accountNo || b.accountNo.trim() === "") b.accountNo = "194010012587";
            }
            if (bName.includes("nations") || bName.includes("ntb")) {
              if (!b.accountNo || b.accountNo.trim() === "") b.accountNo = "100060024944";
            }
          });
        }

        // Ensure delivery details object is initialized
        if (!invoiceData.delivery) {
          invoiceData.delivery = {
            collectorName: "",
            nicNumber: "",
            collectionDate: "",
            collectionTime: "",
            vehicleNo: ""
          };
        }
        // Ensure purchase order / return / logistics / iou details and financials defaults are initialized
        invoiceData.po = Object.assign({}, defaultInvoiceData.po, invoiceData.po || {});
        invoiceData.pr = Object.assign({}, defaultInvoiceData.pr, invoiceData.pr || {});
        invoiceData.iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
        invoiceData.iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
        if (!invoiceData.logistics || typeof invoiceData.logistics !== "object") {
          invoiceData.logistics = {};
        }
        invoiceData.financials = Object.assign({}, defaultInvoiceData.financials, invoiceData.financials || {});
        if (Array.isArray(invoiceData.items)) {
          invoiceData.items.forEach(it => {
            if (it.item === undefined) it.item = "";
            if (it.model === undefined) it.model = "";
            if (it.serialNo === undefined) it.serialNo = "";
            if (it.remarks === undefined) it.remarks = "";
          });
        }

        // Ensure background is enabled by default
        if (invoiceData.settings.showBackground === undefined) {
          invoiceData.settings.showBackground = true;
        }
        if (!invoiceData.settings.bgImagePath) {
          invoiceData.settings.bgImagePath = "assets/background.jpg";
        }
        // Upgrade logo path if previously stored as .png
        if (!invoiceData.branding || invoiceData.branding.mainLogo === "assets/logo.png") {
          invoiceData.branding = invoiceData.branding || {};
          invoiceData.branding.mainLogo = "assets/logo.svg";
        }
        saveData();
      } else {
        invoiceData.meta.date = getTodayDateString();
        invoiceData.meta.refNo = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
      }
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
    }
  }

  // Save to localStorage
  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(invoiceData));
    } catch (e) {
      console.warn("Could not save to localStorage:", e);
    }
  }

  // Setup Global Event Listeners
  function setupEventListeners() {
    // Zoom Buttons
    document.getElementById("btnZoomIn")?.addEventListener("click", () => {
      currentZoom = Math.min(1.5, currentZoom + 0.1);
      applyZoom();
    });

    document.getElementById("btnZoomOut")?.addEventListener("click", () => {
      currentZoom = Math.max(0.5, currentZoom - 0.1);
      applyZoom();
    });

    document.getElementById("btnZoomFit")?.addEventListener("click", () => {
      fitPreviewToScreen();
    });

    document.getElementById("btnZoom100")?.addEventListener("click", () => {
      currentZoom = 1.0;
      applyZoom();
    });

    // Action Buttons
    document.getElementById("btnPrint")?.addEventListener("click", () => {
      window.print();
    });

    document.getElementById("btnSampleData")?.addEventListener("click", () => {
      if (confirm("Load sample data?")) {
        invoiceData.customer = JSON.parse(JSON.stringify(sampleSolarInvoiceData.customer));
        invoiceData.items = JSON.parse(JSON.stringify(sampleSolarInvoiceData.items));
        invoiceData.delivery = JSON.parse(JSON.stringify(sampleSolarInvoiceData.delivery));
        invoiceData.po = Object.assign({}, defaultInvoiceData.po, sampleSolarInvoiceData.po, {
          note: invoiceData.po && invoiceData.po.note ? invoiceData.po.note : defaultInvoiceData.po.note
        });
        invoiceData.pr = Object.assign({}, defaultInvoiceData.pr, sampleSolarInvoiceData.pr, {
          note: invoiceData.pr && invoiceData.pr.note ? invoiceData.pr.note : defaultInvoiceData.pr.note
        });
        invoiceData.iou = Object.assign({}, defaultInvoiceData.iou, sampleSolarInvoiceData.iou, {
          terms: invoiceData.iou && invoiceData.iou.terms ? invoiceData.iou.terms : defaultInvoiceData.iou.terms
        });
        invoiceData.meta.yourRef = sampleSolarInvoiceData.meta.yourRef;
        invoiceData.financials.paid = sampleSolarInvoiceData.financials.paid;
        saveData();
        renderForm();
        updateCalculationsAndPreview();
      }
    });

    document.getElementById("btnClear")?.addEventListener("click", () => {
      if (confirm("Clear all items and form fields?")) {
        invoiceData.customer = { name: "", vatNo: "", address: "", phoneNo: "", email: "" };
        invoiceData.delivery = { collectorName: "", nicNumber: "", collectionDate: "", collectionTime: "", vehicleNo: "" };
        invoiceData.po = Object.assign({}, defaultInvoiceData.po);
        invoiceData.pr = Object.assign({}, defaultInvoiceData.pr);
        invoiceData.iou = Object.assign({}, defaultInvoiceData.iou);
        invoiceData.logistics = {};
        invoiceData.items = [
          { no: 1, item: "", model: "", desc: "", serialNo: "", remarks: "", unit: "Nos", rate: 0, qty: 1 }
        ];
        invoiceData.financials.paid = 0;
        invoiceData.meta.yourRef = "";
        saveData();
        renderForm();
        updateCalculationsAndPreview();
      }
    });

    document.getElementById("btnExportJSON")?.addEventListener("click", exportJSON);
    document.getElementById("fileImportJSON")?.addEventListener("change", importJSON);

    // Window resize auto-adjust if fit mode
    window.addEventListener("resize", () => {
      // Auto adjust if small screen
      if (window.innerWidth < 1200 && currentZoom > 0.8) {
        fitPreviewToScreen();
      }
    });
  }

  // Apply Zoom Scale to A4 Sheet
  function applyZoom() {
    const box = document.getElementById("a4TransformBox");
    const zoomText = document.getElementById("zoomLevelText");
    if (box) {
      box.style.transform = `scale(${currentZoom})`;
    }
    if (zoomText) {
      zoomText.textContent = `${Math.round(currentZoom * 100)}%`;
    }
  }

  function fitPreviewToScreen() {
    const viewport = document.getElementById("previewViewport");
    if (!viewport) return;
    const viewportWidth = viewport.clientWidth - 60;
    // A4 width in px is approx 794px at standard DPI (210mm)
    const a4WidthPx = 794;
    currentZoom = Math.min(1.2, Math.max(0.45, Math.floor((viewportWidth / a4WidthPx) * 100) / 100));
    applyZoom();
  }

  // Handle Logo Upload (Base64 file reader)
  function handleLogoUpload(e, key) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      invoiceData.branding[key] = event.target.result;
      saveData();
      renderPreview();
    };
    reader.readAsDataURL(file);
  }

  // Format Numbers to Sri Lankan / Standard Currency Format (e.g. 1,450,000.00)
  function formatMoney(num) {
    const val = Number(num) || 0;
    return val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Render Editor Form Fields
  function renderForm() {
    const docType = invoiceData.docType || "PROFORMA INVOICE";
    const isDeliveryNote = (docType === "DELIVERY NOTE");
    const isPurchaseOrder = (docType === "PURCHASE ORDER");
    const isPurchaseReturn = (docType === "PURCHASE RETURN");
    const isIou = (docType === "I OWE YOU / DEBT NOTE");
    const logCfg = getLogisticsConfig(docType);
    const pricedCfg = getPricedConfig(docType);
    const customCfg = logCfg || pricedCfg;
    const isLogistics = Boolean(logCfg);
    const isQtyOnlyDoc = isDeliveryNote || isLogistics;

    // Document Title in Header
    const titleEl = document.getElementById("editorHeaderTitle");
    if (titleEl) {
      if (isIou) {
        titleEl.textContent = "I Owe You / Debt Note Editor";
      } else if (customCfg) {
        titleEl.textContent = customCfg.editorTitle;
      } else if (isDeliveryNote) {
        titleEl.textContent = "Delivery Note Editor";
      } else if (isPurchaseOrder) {
        titleEl.textContent = "Purchase Order Editor";
      } else if (isPurchaseReturn) {
        titleEl.textContent = "Purchase Return Editor";
      } else {
        titleEl.textContent = "Invoice Editor";
      }
    }

    // Customer / Supplier Label in Editor
    const custCardTitle = document.getElementById("customerCardTitle");
    if (custCardTitle) {
      if (customCfg) {
        custCardTitle.textContent = customCfg.partyCardTitle;
      } else {
        custCardTitle.textContent = (isPurchaseOrder || isPurchaseReturn) ? "Supplier / Customer Information" : "Customer Information";
      }
    }
    const lblCustName = document.getElementById("lblCustName");
    if (lblCustName) {
      if (customCfg) {
        lblCustName.textContent = customCfg.partyNameLabel;
      } else {
        lblCustName.textContent = (isPurchaseOrder || isPurchaseReturn) ? "Supplier / Customer Name :" : "Customer Name :";
      }
    }

    // Document Type & Meta Fields
    const selDoc = document.getElementById("selDocType");
    if (selDoc) selDoc.value = docType;

    setInputValue("inputRefNo", invoiceData.meta.refNo);
    setInputValue("inputRefSeq", invoiceData.meta.refSeq || "01");
    setInputValue("inputDate", invoiceData.meta.date);
    setInputValue("inputYourRef", invoiceData.meta.yourRef);

    // Customer Fields
    setInputValue("inputCustName", invoiceData.customer.name);
    setInputValue("inputCustVat", invoiceData.customer.vatNo);
    setInputValue("inputCustAddress", invoiceData.customer.address);
    setInputValue("inputCustPhone", invoiceData.customer.phoneNo);
    setInputValue("inputCustEmail", invoiceData.customer.email);

    // Section Visibility Toggles
    const secCustInfo = document.getElementById("sectionCustomerInfo");
    const secTax = document.getElementById("sectionTaxPayment");
    const poNbtToggleRow = document.getElementById("poNbtToggleRow");
    const poNbtAmountRow = document.getElementById("poNbtAmountRow");
    const vatToggleRow = document.getElementById("vatToggleRow");
    const vatAmountRow = document.getElementById("vatAmountRow");
    const paidAmountRow = document.getElementById("paidAmountRow");
    const paidAmountLabel = document.getElementById("paidAmountLabel");
    const balanceDueRow = document.getElementById("balanceDueRow");
    const secDeliverySummary = document.getElementById("sectionDeliverySummary");
    const secBank = document.getElementById("sectionBankAccounts");
    const secTerms = document.getElementById("sectionTermsConditions");
    const secDelivery = document.getElementById("sectionDeliveryDetails");
    const secPoDetails = document.getElementById("sectionPoDetails");
    const secPrDetails = document.getElementById("sectionPrDetails");
    const secLogisticsDetails = document.getElementById("sectionLogisticsDetails");
    const secIouDetails = document.getElementById("sectionIouDetails");

    const hideVat = isIou || Boolean(pricedCfg && !pricedCfg.hasVat);
    const showPaidBalance = isIou || (!isQtyOnlyDoc && !isPurchaseOrder && !isPurchaseReturn && (!pricedCfg || pricedCfg.hasPaidBalance));

    if (secCustInfo) secCustInfo.style.display = isIou ? "none" : "block";
    if (secTax) secTax.style.display = isQtyOnlyDoc ? "none" : "block";
    if (poNbtToggleRow) poNbtToggleRow.style.display = isPurchaseOrder ? "flex" : "none";
    if (poNbtAmountRow) poNbtAmountRow.style.display = isPurchaseOrder ? "flex" : "none";
    if (vatToggleRow) vatToggleRow.style.display = hideVat ? "none" : "flex";
    if (vatAmountRow) vatAmountRow.style.display = hideVat ? "none" : "flex";
    if (paidAmountRow) paidAmountRow.style.display = showPaidBalance ? "flex" : "none";
    if (paidAmountLabel) paidAmountLabel.textContent = (isIou || (pricedCfg && pricedCfg.hasPaidBalance)) ? "Paid / Settled:" : "Paid / Advance:";
    if (balanceDueRow) balanceDueRow.style.display = showPaidBalance ? "flex" : "none";
    if (secDeliverySummary) secDeliverySummary.style.display = isQtyOnlyDoc ? "block" : "none";
    if (secBank) secBank.style.display = (isQtyOnlyDoc || isPurchaseOrder || isPurchaseReturn || pricedCfg || isIou) ? "none" : "block";
    if (secTerms) secTerms.style.display = (isQtyOnlyDoc || isPurchaseOrder || isPurchaseReturn || pricedCfg || isIou) ? "none" : "block";
    if (secDelivery) secDelivery.style.display = isDeliveryNote ? "block" : "none";
    if (secPoDetails) secPoDetails.style.display = isPurchaseOrder ? "block" : "none";
    if (secPrDetails) secPrDetails.style.display = isPurchaseReturn ? "block" : "none";
    if (secLogisticsDetails) secLogisticsDetails.style.display = customCfg ? "block" : "none";
    if (secIouDetails) secIouDetails.style.display = isIou ? "block" : "none";

    if (customCfg) {
      renderLogisticsEditor(docType, customCfg);
    }

    // Financial Options
    const nbtCheckbox = document.getElementById("chkEnableNbt");
    if (nbtCheckbox) nbtCheckbox.checked = Boolean(invoiceData.financials.nbtEnabled);
    setInputValue("inputNbtRate", invoiceData.financials.nbtRate !== undefined ? invoiceData.financials.nbtRate : 2);
    const vatCheckbox = document.getElementById("chkEnableVat");
    if (vatCheckbox) vatCheckbox.checked = invoiceData.financials.vatEnabled;
    setInputValue("inputVatRate", invoiceData.financials.vatRate);
    setInputValue("inputPaidAmount", invoiceData.financials.paid);

    // Terms Fields
    setInputValue("inputTermValidity", invoiceData.terms.validity);
    setInputValue("inputTermDelivery", invoiceData.terms.delivery);
    setInputValue("inputTermPayment", invoiceData.terms.paymentTerms);
    setInputValue("inputTermWarranty", invoiceData.terms.warranty);
    setInputValue("inputTermNote", invoiceData.terms.note);

    // Delivery Details Fields
    if (invoiceData.delivery) {
      setInputValue("inputCollectorName", invoiceData.delivery.collectorName);
      setInputValue("inputCollectorNic", invoiceData.delivery.nicNumber);
      setInputValue("inputCollectionDate", invoiceData.delivery.collectionDate);
      setInputValue("inputCollectionTime", invoiceData.delivery.collectionTime);
      setInputValue("inputVehicleNo", invoiceData.delivery.vehicleNo);
    }

    // Purchase Order Details Fields
    invoiceData.po = Object.assign({}, defaultInvoiceData.po, invoiceData.po || {});
    setInputValue("inputPoRefQuotation", invoiceData.po.refQuotation);
    setInputValue("inputPoProjectRef", invoiceData.po.projectRef);
    setInputValue("inputPoRemarks", invoiceData.po.remarks);
    setInputValue("inputPoContact01", invoiceData.po.contact01);
    setInputValue("inputPoContact02", invoiceData.po.contact02);
    setInputValue("inputPoDeliveryLocation", invoiceData.po.deliveryLocation);
    setInputValue("inputPoDeliveryAddress", invoiceData.po.deliveryAddress);
    setInputValue("inputPoDeliveryDate", invoiceData.po.deliveryDate);
    setInputValue("inputPoNote", invoiceData.po.note);

    // Purchase Return Details Fields
    invoiceData.pr = Object.assign({}, defaultInvoiceData.pr, invoiceData.pr || {});
    setInputValue("inputPrOrigRef", invoiceData.pr.origRef);
    setInputValue("inputPrGrnRef", invoiceData.pr.grnRef);
    setInputValue("inputPrReason", invoiceData.pr.reason);
    setInputValue("inputPrAction", invoiceData.pr.action);
    setInputValue("inputPrRemarks", invoiceData.pr.remarks);
    setInputValue("inputPrContact", invoiceData.pr.contact);
    setInputValue("inputPrAddress", invoiceData.pr.address);
    setInputValue("inputPrReturnDate", invoiceData.pr.returnDate);
    setInputValue("inputPrVehicle", invoiceData.pr.vehicle);
    setInputValue("inputPrNote", invoiceData.pr.note);

    // IOU / Debt Note Details Fields
    invoiceData.iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
    setInputValue("inputIouDebtorName", invoiceData.iou.debtorName);
    setInputValue("inputIouDebtorNic", invoiceData.iou.debtorNic);
    setInputValue("inputIouDebtorDept", invoiceData.iou.debtorDept);
    setInputValue("inputIouDebtorPhone", invoiceData.iou.debtorPhone);
    setInputValue("inputIouReason", invoiceData.iou.reason);
    setInputValue("inputIouAmountWords", invoiceData.iou.amountWords);
    setInputValue("inputIouRepayDate", invoiceData.iou.repayDate);
    setInputValue("inputIouPaymentMethod", invoiceData.iou.paymentMethod || "Cash / Bank Transfer / Other");
    setInputValue("inputIouAdditionalNotes", invoiceData.iou.additionalNotes);
    setInputValue("inputIouTerms", invoiceData.iou.terms);
    setInputValue("inputIouAuthName", invoiceData.iou.authName);
    setInputValue("inputIouAuthDesig", invoiceData.iou.authDesig);
    setInputValue("inputIouWitnessName", invoiceData.iou.witnessName);
    setInputValue("inputIouSettlementDate", invoiceData.iou.settlementDate);
    setInputValue("inputIouStatus", invoiceData.iou.status || "Pending");

    // Render Banks Editor
    renderBanksEditor();

    // Background & Letterhead Settings
    if (!invoiceData.settings) {
      invoiceData.settings = {
        showBackground: true,
        bgImagePath: "assets/background.jpg",
        showHeaderBrand: true,
        showFooterBrand: true
      };
    }
    const bgChk = document.getElementById("chkEnableBg");
    if (bgChk) bgChk.checked = invoiceData.settings.showBackground;
    setInputValue("inputBgPath", invoiceData.settings.bgImagePath);
    const headChk = document.getElementById("chkShowHeaderBrand");
    if (headChk) headChk.checked = invoiceData.settings.showHeaderBrand;
    const footChk = document.getElementById("chkShowFooterBrand");
    if (footChk) footChk.checked = invoiceData.settings.showFooterBrand;

    // Render Items Editor
    renderItemsEditor();

    // Attach Live Input Listeners for Auto-Sync
    attachFormInputListeners();
  }

  function setInputValue(id, val) {
    const el = document.getElementById(id);
    if (el) el.value = val !== undefined ? val : "";
  }

  // Render Dynamic Editor Fields for Logistics / Warehouse / Request Doc Types
  function renderLogisticsEditor(docType, cfg) {
    const titleEl = document.getElementById("logisticsCardTitle");
    if (titleEl) titleEl.textContent = cfg.detailsTitle;

    const bucket = ensureLogisticsBucket(docType);
    const fieldsContainer = document.getElementById("logisticsFieldsEditor");
    if (fieldsContainer) {
      fieldsContainer.innerHTML = "";
      cfg.fields.forEach(f => {
        const group = document.createElement("div");
        group.className = "form-group";

        const lbl = document.createElement("label");
        lbl.textContent = `${f.label} :`;
        group.appendChild(lbl);

        const inputEl = document.createElement(f.type === "textarea" ? "textarea" : "input");
        if (f.type === "textarea") {
          inputEl.rows = 2;
        } else {
          inputEl.type = "text";
        }
        inputEl.placeholder = f.placeholder || "";
        inputEl.value = bucket[f.key] || "";
        const handler = (e) => {
          bucket[f.key] = e.target.value;
          saveData();
          updateCalculationsAndPreview();
        };
        inputEl.oninput = handler;
        inputEl.onchange = handler;

        group.appendChild(inputEl);
        fieldsContainer.appendChild(group);
      });
    }

    const noteEl = document.getElementById("inputLogisticsNote");
    if (noteEl) {
      noteEl.value = bucket.note !== undefined ? bucket.note : cfg.defaultNote;
      const noteHandler = (e) => {
        bucket.note = e.target.value;
        saveData();
        updateCalculationsAndPreview();
      };
      noteEl.oninput = noteHandler;
      noteEl.onchange = noteHandler;
    }
  }

  // Render Items list in editor
  function renderItemsEditor() {
    const container = document.getElementById("itemsEditorList");
    if (!container) return;

    container.innerHTML = "";

    const docType = invoiceData.docType || "PROFORMA INVOICE";
    const isDeliveryNote = (docType === "DELIVERY NOTE");
    const isPurchaseOrder = (docType === "PURCHASE ORDER");
    const isPurchaseReturn = (docType === "PURCHASE RETURN");
    const isIou = (docType === "I OWE YOU / DEBT NOTE");
    const logCfg = getLogisticsConfig(docType);
    const pricedCfg = getPricedConfig(docType);

    invoiceData.items.forEach((item, index) => {
      const itemRowAmount = (Number(item.rate) || 0) * (Number(item.qty) || 0);

      const div = document.createElement("div");
      div.className = "item-card";

      if (isDeliveryNote) {
        // DELIVERY NOTE Item Layout: NO, ITEM, MODEL, QTY, SERIAL NUMBERS
        div.innerHTML = `
          <div class="item-card-header">
            <span class="item-badge">#${index + 1}</span>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.EximiusApp.duplicateItem(${index})" title="Duplicate">Clone</button>
              <button type="button" class="item-btn-remove" onclick="window.EximiusApp.removeItem(${index})" title="Delete item">Delete</button>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex: 1;">
              <label>Item :</label>
              <input type="text" value="${escapeHtml(item.item || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'item', this.value)" placeholder="e.g. Hybrid Inverter" />
            </div>
            <div class="form-group" style="flex: 1;">
              <label>Model :</label>
              <input type="text" value="${escapeHtml(item.model || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'model', this.value)" placeholder="e.g. AlphaESS Smile-G3-T10-INV" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex: 1;">
              <label>Qty :</label>
              <input type="number" min="1" step="1" value="${item.qty !== undefined ? item.qty : 1}" oninput="window.EximiusApp.updateItemProp(${index}, 'qty', this.value)" />
            </div>
            <div class="form-group" style="flex: 2.2;">
              <label>Serial Numbers :</label>
              <input type="text" value="${escapeHtml(item.serialNo || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'serialNo', this.value)" placeholder="e.g. ALPH-G3-26110019, ALPH-G3-26110020" />
            </div>
          </div>
        `;
      } else if (logCfg) {
        // LOGISTICS / WAREHOUSE / REQUEST Item Layout: NO, ITEM, MODEL/SPEC, UNIT, QTY, SERIAL/REMARKS
        const lastProp = logCfg.lastColProp || "serialNo";
        div.innerHTML = `
          <div class="item-card-header">
            <span class="item-badge">#${index + 1}</span>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.EximiusApp.duplicateItem(${index})" title="Duplicate">Clone</button>
              <button type="button" class="item-btn-remove" onclick="window.EximiusApp.removeItem(${index})" title="Delete item">Delete</button>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex: 1;">
              <label>Item :</label>
              <input type="text" value="${escapeHtml(item.item || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'item', this.value)" placeholder="e.g. Hybrid Inverter" />
            </div>
            <div class="form-group" style="flex: 1.2;">
              <label>Model / Specification :</label>
              <input type="text" value="${escapeHtml(item.model || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'model', this.value)" placeholder="e.g. AlphaESS Smile-G3-T10-INV" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex: 0.9;">
              <label>Unit :</label>
              <input type="text" value="${escapeHtml(item.unit || 'Nos')}" oninput="window.EximiusApp.updateItemProp(${index}, 'unit', this.value)" placeholder="Nos, Set, m" />
            </div>
            <div class="form-group" style="flex: 0.9;">
              <label>Qty :</label>
              <input type="number" min="0" step="1" value="${item.qty !== undefined ? item.qty : 1}" oninput="window.EximiusApp.updateItemProp(${index}, 'qty', this.value)" />
            </div>
            <div class="form-group" style="flex: 2.2;">
              <label>${escapeHtml(logCfg.lastColEditorLabel)}</label>
              <input type="text" value="${escapeHtml(item[lastProp] || '')}" oninput="window.EximiusApp.updateItemProp(${index}, '${lastProp}', this.value)" placeholder="${escapeHtml(logCfg.lastColPlaceholder)}" />
            </div>
          </div>
        `;
      } else if (isPurchaseOrder || isPurchaseReturn || pricedCfg || isIou) {
        // PURCHASE ORDER / PURCHASE RETURN / BOQ / IOU Item Layout
        const itemLabel = isIou ? "Particular" : (pricedCfg ? pricedCfg.itemLabel : "Item");
        const specLabel = isIou
          ? "Description / Purpose"
          : (pricedCfg
            ? pricedCfg.specLabel
            : (isPurchaseReturn ? "Description / Return Reason" : "Item Specification"));
        const rateLabel = isIou ? "Unit Amount (Rs.)" : (pricedCfg ? pricedCfg.colRateHeader : "Unit Price (Rs.)");
        const totalLabel = isIou ? "Total (Rs.)" : (pricedCfg ? pricedCfg.colTotalHeader : "Total Price (Rs.)");
        const serialHtml = isPurchaseReturn ? `
          <div class="form-group">
            <label>Serial Number(s) (Optional)</label>
            <input type="text" value="${escapeHtml(item.serialNo || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'serialNo', this.value)" placeholder="e.g. SNG-SN20PT-00192" />
          </div>
        ` : "";
        div.innerHTML = `
          <div class="item-card-header">
            <span class="item-badge">#${index + 1}</span>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.EximiusApp.duplicateItem(${index})" title="Duplicate">Clone</button>
              <button type="button" class="item-btn-remove" onclick="window.EximiusApp.removeItem(${index})" title="Delete item">Delete</button>
            </div>
          </div>
          <div class="form-group">
            <label>${escapeHtml(itemLabel)}</label>
            <input type="text" value="${escapeHtml(item.item || '')}" oninput="window.EximiusApp.updateItemProp(${index}, 'item', this.value)" placeholder="e.g. Sineng SN20PT" />
          </div>
          <div class="form-group">
            <label>${escapeHtml(specLabel)}</label>
            <textarea rows="2" oninput="window.EximiusApp.updateItemProp(${index}, 'desc', this.value)" placeholder="Enter specification or description...">${escapeHtml(item.desc || '')}</textarea>
          </div>
          ${serialHtml}
          <div class="form-row">
            <div class="form-group" style="flex: 1.2;">
              <label>Unit</label>
              <input type="text" value="${escapeHtml(item.unit || 'NOS')}" oninput="window.EximiusApp.updateItemProp(${index}, 'unit', this.value)" placeholder="NOS, Set, kW" />
            </div>
            <div class="form-group" style="flex: 2;">
              <label>${escapeHtml(rateLabel)}</label>
              <input type="number" step="0.01" value="${item.rate > 0 ? item.rate : ''}" oninput="window.EximiusApp.updateItemProp(${index}, 'rate', this.value)" placeholder="0.00" />
            </div>
            <div class="form-group" style="flex: 1.2;">
              <label>Qty</label>
              <input type="number" min="0" step="0.01" value="${item.qty !== undefined ? item.qty : 1}" oninput="window.EximiusApp.updateItemProp(${index}, 'qty', this.value)" />
            </div>
            <div class="form-group" style="flex: 2;">
              <label>${escapeHtml(totalLabel)}</label>
              <input type="text" readonly class="item-row-total" value="${formatMoney(itemRowAmount)}" style="background: #f1f5f9; color: #003b71; font-weight: 700; text-align: right;" />
            </div>
          </div>
        `;
      } else {
        // INVOICES Item Layout: NO, DESCRIPTION, UNIT, RATE, QTY, AMOUNT
        div.innerHTML = `
          <div class="item-card-header">
            <span class="item-badge">#${index + 1}</span>
            <div class="item-actions">
              <button type="button" class="btn btn-sm btn-secondary" onclick="window.EximiusApp.duplicateItem(${index})" title="Duplicate">Clone</button>
              <button type="button" class="item-btn-remove" onclick="window.EximiusApp.removeItem(${index})" title="Delete item">Delete</button>
            </div>
          </div>
          <div class="form-group">
            <label>Item Description</label>
            <textarea rows="2" oninput="window.EximiusApp.updateItemProp(${index}, 'desc', this.value)" placeholder="Enter product or service description...">${escapeHtml(item.desc || '')}</textarea>
          </div>
          <div class="form-row">
            <div class="form-group" style="flex: 1.2;">
              <label>Unit</label>
              <input type="text" value="${item.unit || 'Nos'}" oninput="window.EximiusApp.updateItemProp(${index}, 'unit', this.value)" placeholder="Nos, Set, kW" />
            </div>
            <div class="form-group" style="flex: 2;">
              <label>Unit Rate</label>
              <input type="number" step="0.01" value="${item.rate > 0 ? item.rate : ''}" oninput="window.EximiusApp.updateItemProp(${index}, 'rate', this.value)" placeholder="0.00" />
            </div>
            <div class="form-group" style="flex: 1.2;">
              <label>Qty</label>
              <input type="number" min="1" step="1" value="${item.qty || 1}" oninput="window.EximiusApp.updateItemProp(${index}, 'qty', this.value)" />
            </div>
            <div class="form-group" style="flex: 2;">
              <label>Line Total</label>
              <input type="text" readonly class="item-row-total" value="${formatMoney(itemRowAmount)}" style="background: #f1f5f9; color: #003b71; font-weight: 700; text-align: right;" />
            </div>
          </div>
        `;
      }

      container.appendChild(div);
    });
  }

  // Render Dynamic Banks Editor
  function renderBanksEditor() {
    const container = document.getElementById("banksEditorList");
    if (!container) return;

    container.innerHTML = "";

    if (!Array.isArray(invoiceData.banks)) {
      invoiceData.banks = [];
    }

    invoiceData.banks.forEach((bank, index) => {
      const isEnabled = bank.enabled !== false;
      const card = document.createElement("div");
      card.className = "bank-card-item" + (isEnabled ? "" : " disabled");

      card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0;">
          <label class="switch-label" style="display: inline-flex; align-items: center; gap: 8px; cursor: pointer; margin: 0;">
            <input type="checkbox" class="switch-input" ${isEnabled ? 'checked' : ''} onchange="window.EximiusApp.toggleBank(${index}, this.checked)">
            <span class="switch-slider"></span>
            <span id="bankTitleText_${index}" style="font-weight: 700; color: ${isEnabled ? '#003b71' : '#64748b'}; font-size: 13px;">
              Bank #${index + 1} ${bank.bank ? '– ' + escapeHtml(bank.bank) : ''} ${isEnabled ? '' : '<span style="font-size:11px; color:#94a3b8; font-weight:normal;">(OFF)</span>'}
            </span>
          </label>
          <div style="display: flex; gap: 6px;">
            <button type="button" class="item-btn-remove" onclick="window.EximiusApp.removeBank(${index})" title="Remove Bank">Delete</button>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group" style="flex: 1.2;">
            <label>Bank Name</label>
            <input type="text" value="${escapeHtml(bank.bank || '')}" placeholder="e.g. Commercial Bank" oninput="window.EximiusApp.updateBankProp(${index}, 'bank', this.value)">
          </div>
          <div class="form-group" style="flex: 1;">
            <label>Account No</label>
            <input type="text" value="${escapeHtml(bank.accountNo || '')}" placeholder="e.g. 1000681145" oninput="window.EximiusApp.updateBankProp(${index}, 'accountNo', this.value)">
          </div>
        </div>
        <div class="form-row" style="margin-top: 6px;">
          <div class="form-group" style="flex: 1.3;">
            <label>Branch</label>
            <input type="text" value="${escapeHtml(bank.branch || '')}" placeholder="e.g. Kolonnawa Branch" oninput="window.EximiusApp.updateBankProp(${index}, 'branch', this.value)">
          </div>
          <div class="form-group" style="flex: 0.85;">
            <label>Bank Code</label>
            <input type="text" value="${escapeHtml(bank.bankCode || '')}" placeholder="7083" oninput="window.EximiusApp.updateBankProp(${index}, 'bankCode', this.value)">
          </div>
          <div class="form-group" style="flex: 0.85;">
            <label>Branch Code</label>
            <input type="text" value="${escapeHtml(bank.branchCode || '')}" placeholder="104" oninput="window.EximiusApp.updateBankProp(${index}, 'branchCode', this.value)">
          </div>
        </div>
        <div class="form-row" style="margin-top: 6px;">
          <div class="form-group" style="flex: 1;">
            <label>SWIFT Code</label>
            <input type="text" value="${escapeHtml(bank.swiftCode || '')}" placeholder="e.g. HBLILKLXXXX" oninput="window.EximiusApp.updateBankProp(${index}, 'swiftCode', this.value)">
          </div>
          <div class="form-group" style="flex: 1.2;">
            <label>Account Name</label>
            <input type="text" value="${escapeHtml(bank.accountName || 'Eximius Power and Energy (Private) Limited')}" placeholder="Account Name" oninput="window.EximiusApp.updateBankProp(${index}, 'accountName', this.value)">
          </div>
        </div>
      `;

      container.appendChild(card);
    });
  }

  // Form input listeners for live real-time sync
  function attachFormInputListeners() {
    const bindInput = (id, targetObj, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      const handler = (e) => {
        targetObj[prop] = e.target.value;
        saveData();
        updateCalculationsAndPreview();
      };
      el.oninput = handler;
      el.onchange = handler;
    };

    // Document Type & Ref Auto-Generation
    const selDoc = document.getElementById("selDocType");
    if (selDoc) {
      selDoc.onchange = (e) => {
        invoiceData.docType = e.target.value;
        const autoRef = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
        invoiceData.meta.refNo = autoRef;
        setInputValue("inputRefNo", autoRef);
        saveData();
        renderForm();
        updateCalculationsAndPreview();
      };
    }

    const inSeq = document.getElementById("inputRefSeq");
    if (inSeq) {
      inSeq.oninput = (e) => {
        invoiceData.meta.refSeq = e.target.value;
        const autoRef = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
        invoiceData.meta.refNo = autoRef;
        setInputValue("inputRefNo", autoRef);
        saveData();
        updateCalculationsAndPreview();
      };
    }

    const inDate = document.getElementById("inputDate");
    if (inDate) {
      inDate.onchange = (e) => {
        invoiceData.meta.date = e.target.value;
        const autoRef = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
        invoiceData.meta.refNo = autoRef;
        setInputValue("inputRefNo", autoRef);
        saveData();
        updateCalculationsAndPreview();
      };
    }

    // Manual RefNo & YourRef
    bindInput("inputRefNo", invoiceData.meta, "refNo");
    bindInput("inputYourRef", invoiceData.meta, "yourRef");

    // Customer
    bindInput("inputCustName", invoiceData.customer, "name");
    bindInput("inputCustVat", invoiceData.customer, "vatNo");
    bindInput("inputCustAddress", invoiceData.customer, "address");
    bindInput("inputCustPhone", invoiceData.customer, "phoneNo");
    bindInput("inputCustEmail", invoiceData.customer, "email");

    // Delivery Details
    if (!invoiceData.delivery) {
      invoiceData.delivery = { collectorName: "", nicNumber: "", collectionDate: "", collectionTime: "", vehicleNo: "" };
    }
    bindInput("inputCollectorName", invoiceData.delivery, "collectorName");
    bindInput("inputCollectorNic", invoiceData.delivery, "nicNumber");
    bindInput("inputCollectionDate", invoiceData.delivery, "collectionDate");
    bindInput("inputCollectionTime", invoiceData.delivery, "collectionTime");
    bindInput("inputVehicleNo", invoiceData.delivery, "vehicleNo");

    // Purchase Order Details
    invoiceData.po = Object.assign({}, defaultInvoiceData.po, invoiceData.po || {});
    bindInput("inputPoRefQuotation", invoiceData.po, "refQuotation");
    bindInput("inputPoProjectRef", invoiceData.po, "projectRef");
    bindInput("inputPoRemarks", invoiceData.po, "remarks");
    bindInput("inputPoContact01", invoiceData.po, "contact01");
    bindInput("inputPoContact02", invoiceData.po, "contact02");
    bindInput("inputPoDeliveryLocation", invoiceData.po, "deliveryLocation");
    bindInput("inputPoDeliveryAddress", invoiceData.po, "deliveryAddress");
    bindInput("inputPoDeliveryDate", invoiceData.po, "deliveryDate");
    bindInput("inputPoNote", invoiceData.po, "note");

    // Purchase Return Details
    invoiceData.pr = Object.assign({}, defaultInvoiceData.pr, invoiceData.pr || {});
    bindInput("inputPrOrigRef", invoiceData.pr, "origRef");
    bindInput("inputPrGrnRef", invoiceData.pr, "grnRef");
    bindInput("inputPrReason", invoiceData.pr, "reason");
    bindInput("inputPrAction", invoiceData.pr, "action");
    bindInput("inputPrRemarks", invoiceData.pr, "remarks");
    bindInput("inputPrContact", invoiceData.pr, "contact");
    bindInput("inputPrAddress", invoiceData.pr, "address");
    bindInput("inputPrReturnDate", invoiceData.pr, "returnDate");
    bindInput("inputPrVehicle", invoiceData.pr, "vehicle");
    bindInput("inputPrNote", invoiceData.pr, "note");

    // IOU / Debt Note Details
    invoiceData.iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
    bindInput("inputIouDebtorName", invoiceData.iou, "debtorName");
    bindInput("inputIouDebtorNic", invoiceData.iou, "debtorNic");
    bindInput("inputIouDebtorDept", invoiceData.iou, "debtorDept");
    bindInput("inputIouDebtorPhone", invoiceData.iou, "debtorPhone");
    bindInput("inputIouReason", invoiceData.iou, "reason");
    bindInput("inputIouAmountWords", invoiceData.iou, "amountWords");
    bindInput("inputIouRepayDate", invoiceData.iou, "repayDate");
    bindInput("inputIouPaymentMethod", invoiceData.iou, "paymentMethod");
    bindInput("inputIouAdditionalNotes", invoiceData.iou, "additionalNotes");
    bindInput("inputIouTerms", invoiceData.iou, "terms");
    bindInput("inputIouAuthName", invoiceData.iou, "authName");
    bindInput("inputIouAuthDesig", invoiceData.iou, "authDesig");
    bindInput("inputIouWitnessName", invoiceData.iou, "witnessName");
    bindInput("inputIouSettlementDate", invoiceData.iou, "settlementDate");
    bindInput("inputIouStatus", invoiceData.iou, "status");

    // Financials
    const nbtChk = document.getElementById("chkEnableNbt");
    if (nbtChk) {
      nbtChk.onchange = (e) => {
        invoiceData.financials.nbtEnabled = e.target.checked;
        saveData();
        updateCalculationsAndPreview();
      };
    }

    const nbtRate = document.getElementById("inputNbtRate");
    if (nbtRate) {
      nbtRate.oninput = (e) => {
        invoiceData.financials.nbtRate = parseFloat(e.target.value) || 0;
        saveData();
        updateCalculationsAndPreview();
      };
    }

    const vatChk = document.getElementById("chkEnableVat");
    if (vatChk) {
      vatChk.onchange = (e) => {
        invoiceData.financials.vatEnabled = e.target.checked;
        saveData();
        updateCalculationsAndPreview();
      };
    }

    const vatRate = document.getElementById("inputVatRate");
    if (vatRate) {
      vatRate.oninput = (e) => {
        invoiceData.financials.vatRate = parseFloat(e.target.value) || 0;
        saveData();
        updateCalculationsAndPreview();
      };
    }

    const paidInput = document.getElementById("inputPaidAmount");
    if (paidInput) {
      paidInput.oninput = (e) => {
        invoiceData.financials.paid = parseFloat(e.target.value) || 0;
        saveData();
        updateCalculationsAndPreview();
      };
    }

    // Terms
    bindInput("inputTermValidity", invoiceData.terms, "validity");
    bindInput("inputTermDelivery", invoiceData.terms, "delivery");
    bindInput("inputTermPayment", invoiceData.terms, "paymentTerms");
    bindInput("inputTermWarranty", invoiceData.terms, "warranty");
    bindInput("inputTermNote", invoiceData.terms, "note");

    // Settings
    const chkBg = document.getElementById("chkEnableBg");
    if (chkBg) {
      chkBg.onchange = (e) => {
        if (!invoiceData.settings) invoiceData.settings = {};
        invoiceData.settings.showBackground = e.target.checked;
        saveData();
        updateCalculationsAndPreview();
      };
    }
    const inBgPath = document.getElementById("inputBgPath");
    if (inBgPath) {
      inBgPath.oninput = (e) => {
        if (!invoiceData.settings) invoiceData.settings = {};
        invoiceData.settings.bgImagePath = e.target.value;
        saveData();
        updateCalculationsAndPreview();
      };
    }
    const chkHead = document.getElementById("chkShowHeaderBrand");
    if (chkHead) {
      chkHead.onchange = (e) => {
        if (!invoiceData.settings) invoiceData.settings = {};
        invoiceData.settings.showHeaderBrand = e.target.checked;
        saveData();
        updateCalculationsAndPreview();
      };
    }
    const chkFoot = document.getElementById("chkShowFooterBrand");
    if (chkFoot) {
      chkFoot.onchange = (e) => {
        if (!invoiceData.settings) invoiceData.settings = {};
        invoiceData.settings.showFooterBrand = e.target.checked;
        saveData();
        updateCalculationsAndPreview();
      };
    }
  }

  // Update Calculations & Render Live Preview
  function updateCalculationsAndPreview() {
    let subtotal = 0;
    let totalQty = 0;

    invoiceData.items.forEach((item, idx) => {
      item.no = idx + 1;
      const rate = Number(item.rate) || 0;
      const qty = Number(item.qty) || 0;
      subtotal += rate * qty;
      totalQty += qty;
    });

    const isPurchaseOrder = (invoiceData.docType === "PURCHASE ORDER");
    const isIou = (invoiceData.docType === "I OWE YOU / DEBT NOTE");
    const pricedCfg = getPricedConfig(invoiceData.docType);
    const nbtAmount = (isPurchaseOrder && invoiceData.financials.nbtEnabled)
      ? subtotal * ((Number(invoiceData.financials.nbtRate) || 0) / 100)
      : 0;
    const subtotalAfterNbt = subtotal + nbtAmount;
    const vatBase = isPurchaseOrder ? subtotalAfterNbt : subtotal;

    let vatAmount = 0;
    const vatApplicable = !isIou && (!pricedCfg || pricedCfg.hasVat);
    if (vatApplicable && invoiceData.financials.vatEnabled) {
      vatAmount = vatBase * ((Number(invoiceData.financials.vatRate) || 0) / 100);
    }

    const grandTotal = vatBase + vatAmount;
    const paid = Number(invoiceData.financials.paid) || 0;
    const balance = grandTotal - paid;

    // Update Summary in Form Editor
    setText("summarySubtotal", formatMoney(subtotal));
    setText("summaryNbt", formatMoney(nbtAmount));
    setText("summaryVat", formatMoney(vatAmount));
    setText("summaryGrandTotal", formatMoney(grandTotal));
    setText("summaryBalance", formatMoney(balance));
    setText("editorTotalQty", totalQty);

    // Render Preview Sheet
    renderPreview({
      subtotal,
      nbtAmount,
      subtotalAfterNbt,
      vatAmount,
      grandTotal,
      paid,
      balance,
      totalQty
    });
  }

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  // Render the A4 sheet live preview
  function renderPreview(calcData) {
    const docType = invoiceData.docType || "PROFORMA INVOICE";
    const isDeliveryNote = (docType === "DELIVERY NOTE");
    const isPurchaseOrder = (docType === "PURCHASE ORDER");
    const isPurchaseReturn = (docType === "PURCHASE RETURN");
    const isIou = (docType === "I OWE YOU / DEBT NOTE");
    const logCfg = getLogisticsConfig(docType);
    const pricedCfg = getPricedConfig(docType);
    const customCfg = logCfg || pricedCfg;
    const isLogistics = Boolean(logCfg);
    const isDelivery = isDeliveryNote || isLogistics;

    if (!calcData) {
      let subtotal = 0;
      let totalQty = 0;
      invoiceData.items.forEach(it => {
        subtotal += (Number(it.rate) || 0) * (Number(it.qty) || 0);
        totalQty += (Number(it.qty) || 0);
      });
      const nbtAmount = (isPurchaseOrder && invoiceData.financials.nbtEnabled)
        ? subtotal * ((Number(invoiceData.financials.nbtRate) || 0) / 100)
        : 0;
      const subtotalAfterNbt = subtotal + nbtAmount;
      const vatBase = isPurchaseOrder ? subtotalAfterNbt : subtotal;
      const vatApplicable = !isIou && (!pricedCfg || pricedCfg.hasVat);
      const vat = (vatApplicable && invoiceData.financials.vatEnabled) ? vatBase * ((invoiceData.financials.vatRate || 0) / 100) : 0;
      const grandTotal = vatBase + vat;
      const paid = Number(invoiceData.financials.paid) || 0;
      calcData = {
        subtotal,
        nbtAmount,
        subtotalAfterNbt,
        vatAmount: vat,
        grandTotal,
        paid,
        balance: grandTotal - paid,
        totalQty
      };
    }

    // Background Image Handling
    const sheet = document.getElementById("invoiceDocument");
    if (sheet) {
      sheet.classList.toggle("iou-sheet-mode", isIou);
    }
    const bgImg = document.getElementById("prevBgImg");
    if (invoiceData.settings && invoiceData.settings.showBackground === false) {
      if (sheet) sheet.style.backgroundImage = 'none';
      if (bgImg) bgImg.style.display = 'none';
    } else {
      const bgUrl = (invoiceData.settings && invoiceData.settings.bgImagePath) ? invoiceData.settings.bgImagePath : 'assets/background.jpg';
      if (sheet) {
        sheet.style.backgroundImage = `url('${bgUrl}')`;
        sheet.style.backgroundSize = "210mm 297mm";
        sheet.style.backgroundPosition = "center top";
        sheet.style.backgroundRepeat = "no-repeat";
      }
      if (bgImg) {
        bgImg.style.display = 'block';
        if (!bgImg.src.endsWith(bgUrl)) {
          bgImg.src = bgUrl;
        }
      }
    }

    // Header & Footer Display Toggles
    const headerEl = document.getElementById("companyBrandContainer");
    if (headerEl) {
      headerEl.style.display = (invoiceData.settings && invoiceData.settings.showHeaderBrand === false) ? "none" : "block";
    }
    const footerEl = document.getElementById("invoiceFooterContainer");
    if (footerEl) {
      footerEl.style.display = (invoiceData.settings && invoiceData.settings.showFooterBrand === false) ? "none" : "block";
    }

    // Set Logos
    setImageSrc("prevMainLogo", invoiceData.branding.mainLogo);
    setImageSrc("prevAlphaessLogo", invoiceData.branding.alphaessLogo);
    setImageSrc("prevSinengLogo", invoiceData.branding.sinengLogo);

    // Document Title & Meta
    setText("prevDocTitle", docType);
    setText("prevRefNo", invoiceData.meta.refNo || "");
    setText("prevDate", formatDate(invoiceData.meta.date));
    setText("prevYourRef", invoiceData.meta.yourRef || "");

    // Customer vs IOU Top 2-Column Section
    const custSectionPreview = document.getElementById("customerSectionPreview");
    const iouTopSection = document.getElementById("iouTopSection");
    const iouPaymentBanner = document.getElementById("iouPaymentBanner");

    if (custSectionPreview) custSectionPreview.style.display = isIou ? "none" : "block";
    if (iouTopSection) iouTopSection.style.display = isIou ? "flex" : "none";
    if (iouPaymentBanner) iouPaymentBanner.style.display = isIou ? "block" : "none";

    if (isIou) {
      const iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
      setText("prevIouDebtorName", iou.debtorName || "");
      setText("prevIouDebtorNic", iou.debtorNic || "");
      setText("prevIouDebtorDept", iou.debtorDept || "");
      setText("prevIouDebtorPhone", iou.debtorPhone || "");
      setText("prevIouReason", iou.reason || "");
      setText("prevIouAmountOwed", `Rs. ${formatMoney(calcData.subtotal)}`);
      const words = (iou.amountWords && iou.amountWords.trim())
        ? iou.amountWords.trim()
        : numberToLkrWords(calcData.subtotal);
      setText("prevIouAmountWords", words);
    }

    setText("prevCustName", invoiceData.customer.name || "");
    setText("prevCustVat", invoiceData.customer.vatNo || "");
    setText("prevCustAddress", invoiceData.customer.address || "");
    setText("prevCustPhone", invoiceData.customer.phoneNo || "");
    setText("prevCustEmail", invoiceData.customer.email || "");

    // Render Table Header & Table Body Dynamically
    const poIntroLine = document.getElementById("poIntroLine");
    const itemsTable = document.getElementById("prevItemsTable");
    const thead = document.getElementById("prevTableHead");
    const tbody = document.getElementById("prevTableBody");

    if (poIntroLine) {
      if (isPurchaseOrder) {
        poIntroLine.style.display = "block";
        poIntroLine.textContent = "We are Pleased to purchase the following goods from your Organization:";
      } else if (isPurchaseReturn) {
        poIntroLine.style.display = "block";
        poIntroLine.textContent = "We are returning the following goods to your Organization:";
      } else if (customCfg) {
        poIntroLine.style.display = "block";
        poIntroLine.textContent = customCfg.introText;
      } else {
        poIntroLine.style.display = "none";
      }
    }
    if (itemsTable) {
      itemsTable.classList.toggle("po-table", isPurchaseOrder || isPurchaseReturn || Boolean(pricedCfg));
      itemsTable.classList.toggle("iou-table", isIou);
    }

    if (thead && tbody) {
      if (isDeliveryNote) {
        // DELIVERY NOTE: NO, ITEM, MODEL, QTY, SERIAL NUMBERS
        thead.innerHTML = `
          <tr>
            <th class="col-dn-no">NO</th>
            <th class="col-dn-item">ITEM</th>
            <th class="col-dn-model">MODEL</th>
            <th class="col-dn-qty">QTY</th>
            <th class="col-dn-serial">SERIAL NUMBERS</th>
          </tr>
        `;
        tbody.innerHTML = "";
        invoiceData.items.forEach((item, idx) => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="col-dn-no">${String(idx + 1).padStart(2, '0')}</td>
            <td class="col-dn-item">${escapeHtml(item.item || '')}</td>
            <td class="col-dn-model">${escapeHtml(item.model || '')}</td>
            <td class="col-dn-qty">${item.qty !== undefined ? item.qty : 1}</td>
            <td class="col-dn-serial">${escapeHtml(item.serialNo || '')}</td>
          `;
          tbody.appendChild(tr);
        });
      } else if (logCfg) {
        // LOGISTICS / WAREHOUSE / REQUEST TABLE: NO, ITEM, MODEL / SPECIFICATION, UNIT, QTY, SERIAL NUMBERS / REMARKS
        const lastProp = logCfg.lastColProp || "serialNo";
        thead.innerHTML = `
          <tr>
            <th class="col-lg-no">NO</th>
            <th class="col-lg-item">ITEM</th>
            <th class="col-lg-model">MODEL / SPECIFICATION</th>
            <th class="col-lg-unit">UNIT</th>
            <th class="col-lg-qty">QTY</th>
            <th class="col-lg-serial">${escapeHtml(logCfg.lastColHeader)}</th>
          </tr>
        `;
        tbody.innerHTML = "";
        invoiceData.items.forEach((item, idx) => {
          const hasContent = (item.item && item.item.trim().length > 0) || (item.model && item.model.trim().length > 0);
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="col-lg-no">${String(idx + 1).padStart(2, '0')}</td>
            <td class="col-lg-item">${escapeHtml(item.item || '')}</td>
            <td class="col-lg-model">${escapeHtml(item.model || '')}</td>
            <td class="col-lg-unit">${hasContent ? escapeHtml(item.unit || 'Nos') : ''}</td>
            <td class="col-lg-qty">${item.qty !== undefined ? item.qty : 1}</td>
            <td class="col-lg-serial">${escapeHtml(item[lastProp] || '')}</td>
          `;
          tbody.appendChild(tr);
        });
      } else if (isPurchaseOrder || isPurchaseReturn || pricedCfg || isIou) {
        // PURCHASE ORDER / PURCHASE RETURN / BOQ / IOU: Ref, Item, Spec, Unit, Qty, Unit Price(Rs.), Total Price (Rs.)
        const itemHeader = isIou ? "Particular" : (pricedCfg ? pricedCfg.colItemHeader : "Item");
        const specHeader = isIou
          ? "Description / Purpose"
          : (pricedCfg
            ? pricedCfg.colSpecHeader
            : (isPurchaseReturn ? "Description / Reason" : "Item Specification"));
        const rateHeader = isIou ? "Unit Amount (Rs.)" : (pricedCfg ? pricedCfg.colRateHeader : "Unit Price(Rs.)");
        const totalHeader = isIou ? "Total (Rs.)" : (pricedCfg ? pricedCfg.colTotalHeader : "Total Price (Rs.)");
        thead.innerHTML = `
          <tr>
            <th class="col-po-ref">Ref</th>
            <th class="col-po-item">${escapeHtml(itemHeader)}</th>
            <th class="col-po-spec">${escapeHtml(specHeader)}</th>
            <th class="col-po-unit">Unit</th>
            <th class="col-po-qty">Qty</th>
            <th class="col-po-rate">${escapeHtml(rateHeader)}</th>
            <th class="col-po-total">${escapeHtml(totalHeader)}</th>
          </tr>
        `;
        tbody.innerHTML = "";
        invoiceData.items.forEach((item, idx) => {
          const lineTotal = (Number(item.rate) || 0) * (Number(item.qty) || 0);
          const hasContent = (item.item && item.item.trim().length > 0) || (item.desc && item.desc.trim().length > 0);
          const hasRate = Number(item.rate) > 0;
          const serialLine = (isPurchaseReturn && item.serialNo && item.serialNo.trim())
            ? `<div class="pr-serial-sub">S/N: ${escapeHtml(item.serialNo.trim())}</div>`
            : "";

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="col-po-ref">${idx + 1}</td>
            <td class="col-po-item">${escapeHtml(item.item || '')}</td>
            <td class="col-po-spec">${escapeHtml(item.desc || '')}${serialLine}</td>
            <td class="col-po-unit">${(hasContent || hasRate) ? escapeHtml(item.unit || 'NOS') : ''}</td>
            <td class="col-po-qty">${(hasContent || hasRate) ? (Number(item.qty) || 0).toFixed(2) : ''}</td>
            <td class="col-po-rate">${hasRate ? formatMoney(item.rate) : ''}</td>
            <td class="col-po-total">${lineTotal > 0 ? formatMoney(lineTotal) : ''}</td>
          `;
          tbody.appendChild(tr);
        });
      } else {
        // INVOICES (PROFORMA INVOICE, QUOTATION, TAX INVOICE)
        thead.innerHTML = `
          <tr>
            <th class="col-no">NO</th>
            <th class="col-desc">DESCRIPTION</th>
            <th class="col-unit">UNIT</th>
            <th class="col-rate">RATE</th>
            <th class="col-qty">QTY</th>
            <th class="col-amount">AMOUNT</th>
          </tr>
        `;
        tbody.innerHTML = "";
        invoiceData.items.forEach((item, idx) => {
          const lineTotal = (Number(item.rate) || 0) * (Number(item.qty) || 0);
          const hasDesc = item.desc && item.desc.trim().length > 0;
          const hasRate = Number(item.rate) > 0;

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td class="col-no">${String(idx + 1).padStart(2, '0')}</td>
            <td class="col-desc">${escapeHtml(item.desc || '')}</td>
            <td class="col-unit">${(hasDesc || hasRate) ? escapeHtml(item.unit || '') : ''}</td>
            <td class="col-rate">${hasRate ? formatMoney(item.rate) : ''}</td>
            <td class="col-qty">${(hasDesc || hasRate) ? item.qty : ''}</td>
            <td class="col-amount">${lineTotal > 0 ? formatMoney(lineTotal) : ''}</td>
          `;
          tbody.appendChild(tr);
        });
      }
    }

    // Totals Section Handling
    const totalsSecContainer = document.querySelector(".totals-section-container");
    if (totalsSecContainer) {
      totalsSecContainer.classList.toggle("iou-totals-mode", isIou);
    }
    const invTotalsSec = document.getElementById("invoiceTotalsSection");
    const delivTotalsSec = document.getElementById("deliveryTotalsSection");
    const poTotalsSec = document.getElementById("poTotalsSection");
    const prTotalsSec = document.getElementById("prTotalsSection");

    if (isDelivery) {
      if (invTotalsSec) invTotalsSec.style.display = "none";
      if (delivTotalsSec) delivTotalsSec.style.display = "block";
      if (poTotalsSec) poTotalsSec.style.display = "none";
      if (prTotalsSec) prTotalsSec.style.display = "none";
      setText("prevTotalQty", calcData.totalQty !== undefined ? calcData.totalQty : 0);
    } else if (isPurchaseOrder) {
      if (invTotalsSec) invTotalsSec.style.display = "none";
      if (delivTotalsSec) delivTotalsSec.style.display = "none";
      if (poTotalsSec) poTotalsSec.style.display = "flex";
      if (prTotalsSec) prTotalsSec.style.display = "none";

      const po = invoiceData.po || {};
      const refQuotText = (po.refQuotation && po.refQuotation.trim()) ? `Ref Quotation - ${po.refQuotation.trim()}` : "";
      setText("prevPoRefQuotation", refQuotText);

      setText("prevPoSubTotal", formatMoney(calcData.subtotal));
      setText("prevPoNbtLabel", `NBT ${invoiceData.financials.nbtRate !== undefined ? invoiceData.financials.nbtRate : 2}%`);
      setText("prevPoNbtAmount", formatMoney(calcData.nbtAmount || 0));
      setText("prevPoMidTotal", formatMoney(calcData.subtotalAfterNbt !== undefined ? calcData.subtotalAfterNbt : calcData.subtotal));
      setText("prevPoVatLabel", `VAT ${invoiceData.financials.vatRate !== undefined ? invoiceData.financials.vatRate : 18}%`);
      setText("prevPoVatAmount", formatMoney(calcData.vatAmount));
      setText("prevPoGrandTotal", formatMoney(calcData.grandTotal));
    } else if (isPurchaseReturn || pricedCfg || isIou) {
      if (invTotalsSec) invTotalsSec.style.display = "none";
      if (delivTotalsSec) delivTotalsSec.style.display = "none";
      if (poTotalsSec) poTotalsSec.style.display = "none";
      if (prTotalsSec) prTotalsSec.style.display = "flex";

      const prVatRow = document.getElementById("prVatRow");
      const prPaidRow = document.getElementById("prPaidRow");

      if (isIou) {
        setText("prevPrOrigRefInline", "");
        setText("prevPrSubTotalLabel", "Total Debt");
        setText("prevPrSubTotal", `Rs. ${formatMoney(calcData.subtotal)}`);
        if (prVatRow) prVatRow.style.display = "none";
        if (prPaidRow) prPaidRow.style.display = "table-row";
        setText("prevPrPaidAmount", `Rs. ${formatMoney(calcData.paid)}`);
        setText("prevPrTotalLabel", "BALANCE OWED");
        setText("prevPrGrandTotal", `Rs. ${formatMoney(calcData.balance)}`);
      } else if (pricedCfg) {
        const bucket = ensureLogisticsBucket(docType);
        const refVal = (pricedCfg.inlineRefKey && bucket[pricedCfg.inlineRefKey]) ? String(bucket[pricedCfg.inlineRefKey]).trim() : "";
        setText("prevPrOrigRefInline", refVal ? `${pricedCfg.inlineRefPrefix} - ${refVal}` : "");
        setText("prevPrSubTotalLabel", pricedCfg.subTotalLabel);
        setText("prevPrSubTotal", formatMoney(calcData.subtotal));
        if (prVatRow) prVatRow.style.display = pricedCfg.hasVat ? "table-row" : "none";
        setText("prevPrVatLabel", `VAT(${invoiceData.financials.vatRate !== undefined ? invoiceData.financials.vatRate : 18}%)`);
        setText("prevPrVatAmount", formatMoney(calcData.vatAmount));
        if (prPaidRow) prPaidRow.style.display = pricedCfg.hasPaidBalance ? "table-row" : "none";
        setText("prevPrPaidAmount", formatMoney(calcData.paid));
        setText("prevPrTotalLabel", pricedCfg.totalLabel);
        setText("prevPrGrandTotal", formatMoney(pricedCfg.hasPaidBalance ? calcData.balance : calcData.grandTotal));
      } else {
        const pr = invoiceData.pr || {};
        const origRefText = (pr.origRef && pr.origRef.trim()) ? `Ref Original PO / Inv - ${pr.origRef.trim()}` : "";
        setText("prevPrOrigRefInline", origRefText);
        setText("prevPrSubTotalLabel", "Sub Total");
        setText("prevPrSubTotal", formatMoney(calcData.subtotal));
        if (prVatRow) prVatRow.style.display = "table-row";
        setText("prevPrVatLabel", `VAT(${invoiceData.financials.vatRate !== undefined ? invoiceData.financials.vatRate : 18}%)`);
        setText("prevPrVatAmount", formatMoney(calcData.vatAmount));
        if (prPaidRow) prPaidRow.style.display = "none";
        setText("prevPrTotalLabel", "TOTAL");
        setText("prevPrGrandTotal", formatMoney(calcData.grandTotal));
      }
    } else {
      if (invTotalsSec) invTotalsSec.style.display = "block";
      if (delivTotalsSec) delivTotalsSec.style.display = "none";
      if (poTotalsSec) poTotalsSec.style.display = "none";
      if (prTotalsSec) prTotalsSec.style.display = "none";

      setText("prevTotal", formatMoney(calcData.subtotal));
      const vatLabel = document.getElementById("prevVatLabel");
      if (vatLabel) {
        vatLabel.textContent = `VAT(${invoiceData.financials.vatRate}%)`;
      }
      setText("prevVatAmount", formatMoney(calcData.vatAmount));
      setText("prevGrandTotal", formatMoney(calcData.grandTotal));
      setText("prevPaid", formatMoney(calcData.paid));
      setText("prevBalance", formatMoney(calcData.balance));
    }

    // Payment Instructions & Bank Details Section
    const bankBlock = document.getElementById("prevBankBlock");
    const paymentSection = document.getElementById("paymentSectionContainer");

    if (isDelivery || isPurchaseOrder || isPurchaseReturn || pricedCfg || isIou) {
      if (paymentSection) paymentSection.style.display = "none";
    } else {
      if (bankBlock) {
        bankBlock.innerHTML = "";
        const activeBanks = (Array.isArray(invoiceData.banks) ? invoiceData.banks : []).filter(b => b.enabled !== false);

        if (paymentSection) {
          paymentSection.style.display = activeBanks.length > 0 ? "block" : "none";
        }

        activeBanks.forEach(b => {
          const item = document.createElement("div");
          item.className = "bank-item";
          item.innerHTML = `
            <div class="bank-line">
              <span class="bank-lbl-main">Account Name</span>
              <span class="bank-colon">:</span>
              <span class="bank-val-main">${escapeHtml(b.accountName || "Eximius Power and Energy (Private) Limited")}</span>
            </div>
            <div class="bank-line">
              <span class="bank-lbl-main">Account No</span>
              <span class="bank-colon">:</span>
              <span class="bank-val-main">${escapeHtml(b.accountNo || "")}</span>
            </div>
            <div class="bank-line-split">
              <div class="bank-split-left">
                <span class="bank-lbl-main">Bank</span>
                <span class="bank-colon">:</span>
                <span class="bank-val-main">${escapeHtml(b.bank || "")}</span>
              </div>
              <div class="bank-split-right">
                <span class="bank-lbl-sub">Bank Code</span>
                <span class="bank-colon">:</span>
                <span class="bank-val-main">${escapeHtml(b.bankCode || "")}</span>
              </div>
            </div>
            <div class="bank-line-split">
              <div class="bank-split-left">
                <span class="bank-lbl-main">Branch</span>
                <span class="bank-colon">:</span>
                <span class="bank-val-main">${escapeHtml(b.branch || "")}</span>
              </div>
              <div class="bank-split-right">
                <span class="bank-lbl-sub">Branch Code</span>
                <span class="bank-colon">:</span>
                <span class="bank-val-main">${escapeHtml(b.branchCode || "")}</span>
              </div>
            </div>
            <div class="bank-line">
              <span class="bank-lbl-main">SWIFT Code</span>
              <span class="bank-colon">:</span>
              <span class="bank-val-main">${escapeHtml(b.swiftCode || "")}</span>
            </div>
          `;
          bankBlock.appendChild(item);
        });
      }
    }

    // Terms vs Delivery Details vs Purchase Order / Return / Logistics / IOU Details Section
    const termsSection = document.getElementById("termsSectionContainer");
    const deliverySection = document.getElementById("deliveryDetailsSectionContainer");
    const poDetailsSection = document.getElementById("poDetailsSectionContainer");
    const prDetailsSection = document.getElementById("prDetailsSectionContainer");
    const logisticsSection = document.getElementById("logisticsDetailsSectionContainer");
    const iouBottomSection = document.getElementById("iouBottomSection");

    if (isIou) {
      if (termsSection) termsSection.style.display = "none";
      if (deliverySection) deliverySection.style.display = "none";
      if (poDetailsSection) poDetailsSection.style.display = "none";
      if (prDetailsSection) prDetailsSection.style.display = "none";
      if (logisticsSection) logisticsSection.style.display = "none";
      if (iouBottomSection) iouBottomSection.style.display = "flex";

      const iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
      setText("prevIouRepayDate", iou.repayDate ? formatDate(iou.repayDate) : "____ / ____ / ________");
      setText("prevIouPaymentMethod", iou.paymentMethod || "Cash / Bank Transfer / Other");
      setText("prevIouAdditionalNotes", iou.additionalNotes || "");
      setText("prevIouTerms", iou.terms || defaultInvoiceData.iou.terms);
      setText("prevIouSigDebtorName", iou.debtorName || "");
      setText("prevIouSigAuthName", iou.authName || "");
      setText("prevIouSigAuthDesig", iou.authDesig || "");
      setText("prevIouSigWitnessName", iou.witnessName || "");
      setText("prevIouOfficeSettled", calcData.paid > 0 ? `Rs. ${formatMoney(calcData.paid)}` : "Rs. ________");
      setText("prevIouOfficeBalance", calcData.subtotal > 0 ? `Rs. ${formatMoney(calcData.balance)}` : "Rs. ________");
      setText("prevIouOfficeDate", iou.settlementDate ? formatDate(iou.settlementDate) : "____ / ____ / ______");

      const status = iou.status || "Pending";
      document.getElementById("chkIouPending")?.classList.toggle("checked", status === "Pending");
      document.getElementById("chkIouPartial")?.classList.toggle("checked", status === "Partially Paid");
      document.getElementById("chkIouSettled")?.classList.toggle("checked", status === "Fully Settled");
    } else if (isDeliveryNote) {
      if (termsSection) termsSection.style.display = "none";
      if (deliverySection) deliverySection.style.display = "block";
      if (poDetailsSection) poDetailsSection.style.display = "none";
      if (prDetailsSection) prDetailsSection.style.display = "none";
      if (logisticsSection) logisticsSection.style.display = "none";
      if (iouBottomSection) iouBottomSection.style.display = "none";

      const del = invoiceData.delivery || {};
      setText("prevCollectorName", del.collectorName || "");
      setText("prevCollectorNic", del.nicNumber || "");
      setText("prevCollectionDate", formatDate(del.collectionDate));
      setText("prevCollectionTime", formatTime(del.collectionTime));
      setText("prevVehicleNo", del.vehicleNo || "");
    } else if (customCfg) {
      if (termsSection) termsSection.style.display = "none";
      if (deliverySection) deliverySection.style.display = "none";
      if (poDetailsSection) poDetailsSection.style.display = "none";
      if (prDetailsSection) prDetailsSection.style.display = "none";
      if (logisticsSection) logisticsSection.style.display = "block";
      if (iouBottomSection) iouBottomSection.style.display = "none";

      setText("prevLogisticsTitle", customCfg.detailsTitle);
      const bucket = ensureLogisticsBucket(docType);
      const gridEl = document.getElementById("prevLogisticsGrid");
      if (gridEl) {
        gridEl.innerHTML = "";
        customCfg.fields.forEach(f => {
          const row = document.createElement("div");
          row.className = "po-meta-row";
          row.innerHTML = `
            <div class="po-meta-label">${escapeHtml(f.label)}</div>
            <div class="po-meta-colon">:</div>
            <div class="po-meta-val">${escapeHtml(bucket[f.key] || "")}</div>
          `;
          gridEl.appendChild(row);
        });
      }

      const noteVal = bucket.note !== undefined ? bucket.note : customCfg.defaultNote;
      const noteBlock = document.getElementById("prevLogisticsNoteBlock");
      if (noteBlock) {
        noteBlock.style.display = (noteVal && noteVal.trim().length > 0) ? "block" : "none";
      }
      setText("prevLogisticsNote", noteVal || "");
    } else if (isPurchaseOrder) {
      if (termsSection) termsSection.style.display = "none";
      if (deliverySection) deliverySection.style.display = "none";
      if (poDetailsSection) poDetailsSection.style.display = "block";
      if (prDetailsSection) prDetailsSection.style.display = "none";
      if (logisticsSection) logisticsSection.style.display = "none";
      if (iouBottomSection) iouBottomSection.style.display = "none";

      const po = Object.assign({}, defaultInvoiceData.po, invoiceData.po || {});
      setText("prevPoProjectRef", po.projectRef || "");
      setText("prevPoRemarks", po.remarks || "");
      setText("prevPoContact01", po.contact01 || "");
      setText("prevPoContact02", po.contact02 || "");
      setText("prevPoDeliveryLocation", po.deliveryLocation || "");
      setText("prevPoDeliveryAddress", po.deliveryAddress || "");
      setText("prevPoDeliveryDate", po.deliveryDate || "");
      setText("prevPoNote", po.note || "");
    } else if (isPurchaseReturn) {
      if (termsSection) termsSection.style.display = "none";
      if (deliverySection) deliverySection.style.display = "none";
      if (poDetailsSection) poDetailsSection.style.display = "none";
      if (prDetailsSection) prDetailsSection.style.display = "block";
      if (logisticsSection) logisticsSection.style.display = "none";
      if (iouBottomSection) iouBottomSection.style.display = "none";

      const pr = Object.assign({}, defaultInvoiceData.pr, invoiceData.pr || {});
      setText("prevPrOrigRef", pr.origRef || "");
      setText("prevPrGrnRef", pr.grnRef || "");
      setText("prevPrReason", pr.reason || "");
      setText("prevPrAction", pr.action || "");
      setText("prevPrRemarks", pr.remarks || "");
      setText("prevPrContact", pr.contact || "");
      setText("prevPrAddress", pr.address || "");
      setText("prevPrReturnDate", pr.returnDate || "");
      setText("prevPrVehicle", pr.vehicle || "");
      setText("prevPrNote", pr.note || "");
    } else {
      if (termsSection) termsSection.style.display = "block";
      if (deliverySection) deliverySection.style.display = "none";
      if (poDetailsSection) poDetailsSection.style.display = "none";
      if (prDetailsSection) prDetailsSection.style.display = "none";
      if (logisticsSection) logisticsSection.style.display = "none";
      if (iouBottomSection) iouBottomSection.style.display = "none";

      setText("prevTermValidity", invoiceData.terms.validity);
      setText("prevTermDelivery", invoiceData.terms.delivery);
      setText("prevTermPayment", invoiceData.terms.paymentTerms);
      setText("prevTermWarranty", invoiceData.terms.warranty);
      setText("prevTermNote", invoiceData.terms.note);
    }
  }

  function setImageSrc(id, src) {
    const el = document.getElementById(id);
    if (el && src && el.getAttribute('data-curr-src') !== src) {
      el.setAttribute('data-curr-src', src);
      el.src = src;
    }
  }

  function formatDate(dStr) {
    if (!dStr) return "";
    try {
      const parts = dStr.split('-');
      if (parts.length === 3) {
        // Return DD/MM/YYYY
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    } catch (e) { }
    return dStr;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Export & Import
  function exportJSON() {
    const docName = (invoiceData.docType || 'Document').replace(/\s+/g, '_');
    const refPart = (invoiceData.meta.refNo || 'Ref').replace(/[^a-zA-Z0-9_-]/g, '_');
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(invoiceData, null, 2));
    const downloadAnchor = document.createElement('a');
    const filename = `Eximius_${docName}_${refPart}.json`;
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  function importJSON(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        const imported = JSON.parse(event.target.result);
        invoiceData = Object.assign({}, defaultInvoiceData, imported);
        if (!invoiceData.docType || invoiceData.docType === "DELIVERY ORDER") {
          invoiceData.docType = "PROFORMA INVOICE";
          if (invoiceData.meta && invoiceData.meta.refNo && invoiceData.meta.refNo.startsWith("EPEDO")) {
            invoiceData.meta.refNo = generateRefNumber(invoiceData.docType, invoiceData.meta.date, invoiceData.meta.refSeq);
          }
        }

        // Migrate legacy banks object {bank1, bank2, bank3} to array if imported
        if (invoiceData.banks && !Array.isArray(invoiceData.banks)) {
          const bObj = invoiceData.banks;
          invoiceData.banks = [];
          ['bank1', 'bank2', 'bank3'].forEach(k => {
            if (bObj[k]) {
              invoiceData.banks.push({
                enabled: bObj[k].enabled !== false,
                accountName: bObj[k].accountName || "Eximius Power and Energy (Private) Limited",
                accountNo: bObj[k].accountNo || "",
                bank: bObj[k].bank || "",
                bankCode: bObj[k].bankCode || "",
                branch: bObj[k].branch || "",
                branchCode: bObj[k].branchCode || "",
                swiftCode: bObj[k].swiftCode || ""
              });
            }
          });
        }

        if (Array.isArray(invoiceData.banks)) {
          invoiceData.banks.forEach(b => {
            const bName = (b.bank || '').toLowerCase();
            if (bName.includes("commercial") || bName.includes("combank")) {
              if (!b.accountNo || b.accountNo.trim() === "") b.accountNo = "1000681145";
            }
          });
        }

        if (Array.isArray(invoiceData.items)) {
          invoiceData.items.forEach(it => {
            if (it.item === undefined) it.item = "";
            if (it.model === undefined) it.model = "";
            if (it.serialNo === undefined) it.serialNo = "";
            if (it.remarks === undefined) it.remarks = "";
          });
        }

        invoiceData.po = Object.assign({}, defaultInvoiceData.po, invoiceData.po || {});
        invoiceData.pr = Object.assign({}, defaultInvoiceData.pr, invoiceData.pr || {});
        invoiceData.iou = Object.assign({}, defaultInvoiceData.iou, invoiceData.iou || {});
        if (!invoiceData.logistics || typeof invoiceData.logistics !== "object") {
          invoiceData.logistics = {};
        }
        invoiceData.financials = Object.assign({}, defaultInvoiceData.financials, invoiceData.financials || {});

        saveData();
        renderForm();
        updateCalculationsAndPreview();
        alert("Invoice JSON loaded successfully!");
      } catch (err) {
        alert("Invalid JSON file: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = ""; // reset
  }

  // Expose global methods for inline events
  window.EximiusApp = {
    addItem: function () {
      invoiceData.items.push({
        no: invoiceData.items.length + 1,
        item: "",
        model: "",
        desc: "",
        serialNo: "",
        remarks: "",
        unit: "Nos",
        rate: 0,
        qty: 1
      });
      saveData();
      renderItemsEditor();
      updateCalculationsAndPreview();
    },

    removeItem: function (idx) {
      if (invoiceData.items.length <= 1) {
        // Clear instead of removing last item
        invoiceData.items[0] = { no: 1, item: "", model: "", desc: "", serialNo: "", remarks: "", unit: "Nos", rate: 0, qty: 1 };
      } else {
        invoiceData.items.splice(idx, 1);
      }
      saveData();
      renderItemsEditor();
      updateCalculationsAndPreview();
    },

    duplicateItem: function (idx) {
      const target = invoiceData.items[idx];
      if (!target) return;
      const clone = Object.assign({}, target);
      invoiceData.items.splice(idx + 1, 0, clone);
      saveData();
      renderItemsEditor();
      updateCalculationsAndPreview();
    },

    updateItemProp: function (idx, prop, value) {
      if (invoiceData.items[idx]) {
        if (prop === 'rate' || prop === 'qty') {
          invoiceData.items[idx][prop] = Number(value) || 0;
        } else {
          invoiceData.items[idx][prop] = value;
        }
        saveData();
        // Update only calculations and preview for high performance typing
        updateCalculationsAndPreview();

        // Update row total input if present in invoice mode
        const itemCards = document.querySelectorAll(".item-card");
        if (itemCards[idx]) {
          const rowTotalInput = itemCards[idx].querySelector(".item-row-total");
          if (rowTotalInput) {
            const lineTotal = (Number(invoiceData.items[idx].rate) || 0) * (Number(invoiceData.items[idx].qty) || 0);
            rowTotalInput.value = formatMoney(lineTotal);
          }
        }
      }
    },

    addBank: function () {
      if (!Array.isArray(invoiceData.banks)) {
        invoiceData.banks = [];
      }
      invoiceData.banks.push({
        enabled: true,
        accountName: "Eximius Power and Energy (Private) Limited",
        accountNo: "",
        bank: "",
        bankCode: "",
        branch: "",
        branchCode: "",
        swiftCode: ""
      });
      saveData();
      renderBanksEditor();
      updateCalculationsAndPreview();
    },

    toggleBank: function (idx, isChecked) {
      if (invoiceData.banks && invoiceData.banks[idx]) {
        invoiceData.banks[idx].enabled = isChecked;
        saveData();
        renderBanksEditor();
        updateCalculationsAndPreview();
      }
    },

    removeBank: function (idx) {
      if (invoiceData.banks && invoiceData.banks[idx]) {
        if (confirm("Remove this bank account?")) {
          invoiceData.banks.splice(idx, 1);
          saveData();
          renderBanksEditor();
          updateCalculationsAndPreview();
        }
      }
    },

    updateBankProp: function (idx, prop, value) {
      if (invoiceData.banks && invoiceData.banks[idx]) {
        invoiceData.banks[idx][prop] = value;
        saveData();
        updateCalculationsAndPreview();

        if (prop === 'bank') {
          const titleSpan = document.getElementById(`bankTitleText_${idx}`);
          if (titleSpan) {
            const isEnabled = invoiceData.banks[idx].enabled !== false;
            titleSpan.innerHTML = `Bank #${idx + 1} ${value ? '– ' + escapeHtml(value) : ''} ${isEnabled ? '' : '<span style="font-size:11px; color:#94a3b8; font-weight:normal;">(OFF)</span>'}`;
          }
        }
      }
    }
  };

  // Launch on DOM Ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();

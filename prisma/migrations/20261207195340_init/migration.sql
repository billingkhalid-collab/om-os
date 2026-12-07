-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'OM', 'DISPATCHER', 'SAFETY', 'FLEET', 'BILLING', 'CLIENT');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('INVITED', 'ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "CarrierStatus" AS ENUM ('ONBOARDING', 'ACTIVE', 'PAUSED', 'TERMINATED');

-- CreateEnum
CREATE TYPE "AuthorityStatus" AS ENUM ('ACTIVE', 'PENDING', 'INACTIVE', 'REVOKED', 'OUT_OF_SERVICE');

-- CreateEnum
CREATE TYPE "ServiceBillingModel" AS ENUM ('PERCENT_OF_GROSS', 'FLAT_PER_TRUCK_WEEK', 'FLAT_PER_LOAD', 'HYBRID');

-- CreateEnum
CREATE TYPE "SafetyServicePlan" AS ENUM ('NONE', 'SUBSCRIBED', 'PER_TASK');

-- CreateEnum
CREATE TYPE "EquipmentType" AS ENUM ('DRY_VAN', 'REEFER', 'FLATBED', 'STEP_DECK', 'CONESTOGA', 'POWER_ONLY', 'HOTSHOT');

-- CreateEnum
CREATE TYPE "OwnershipType" AS ENUM ('COMPANY', 'OWNER_OPERATOR', 'LEASE_PURCHASE', 'RENTAL');

-- CreateEnum
CREATE TYPE "EquipmentStatus" AS ENUM ('ACTIVE', 'IN_SHOP', 'YARD', 'INACTIVE', 'SOLD');

-- CreateEnum
CREATE TYPE "ComplianceLight" AS ENUM ('GREEN', 'YELLOW', 'RED');

-- CreateEnum
CREATE TYPE "DriverType" AS ENUM ('COMPANY', 'OWNER_OPERATOR', 'LEASE_OPERATOR');

-- CreateEnum
CREATE TYPE "DriverPayType" AS ENUM ('PER_MILE', 'PERCENT_OF_GROSS', 'FLAT_PER_LOAD', 'HOURLY');

-- CreateEnum
CREATE TYPE "DriverStatus" AS ENUM ('APPLICANT', 'ACTIVE', 'VACATION', 'INACTIVE', 'TERMINATED');

-- CreateEnum
CREATE TYPE "LoadStatus" AS ENUM ('BOOKED', 'DISPATCHED', 'AT_PICKUP', 'IN_TRANSIT', 'AT_DELIVERY', 'DELIVERED', 'POD_UPLOADED', 'INVOICED', 'FACTORED', 'PAID', 'CANCELLED', 'TONU');

-- CreateEnum
CREATE TYPE "StopType" AS ENUM ('PICKUP', 'DELIVERY');

-- CreateEnum
CREATE TYPE "AccessorialType" AS ENUM ('DETENTION', 'LAYOVER', 'TONU', 'LUMPER', 'DRIVER_ASSIST', 'STOP_OFF', 'REDELIVERY', 'OTHER');

-- CreateEnum
CREATE TYPE "AccessorialStatus" AS ENUM ('TRIGGERED', 'REQUESTED', 'APPROVED', 'DENIED', 'BILLED');

-- CreateEnum
CREATE TYPE "LoadDocType" AS ENUM ('RATE_CONFIRMATION', 'BOL', 'POD', 'LUMPER_RECEIPT', 'SCALE_TICKET', 'INVOICE', 'OTHER');

-- CreateEnum
CREATE TYPE "DocReviewStatus" AS ENUM ('MISSING', 'RECEIVED', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "CheckResult" AS ENUM ('PASS', 'WARN', 'BLOCK');

-- CreateEnum
CREATE TYPE "LocationType" AS ENUM ('SHIPPER', 'RECEIVER', 'SHIPPER_RECEIVER', 'SERVICE_CENTER', 'YARD', 'TRUCK_STOP');

-- CreateEnum
CREATE TYPE "PmServiceType" AS ENUM ('OIL_CHANGE', 'PM_A', 'PM_B', 'PM_C', 'DOT_ANNUAL', 'REEFER_UNIT', 'TIRES', 'BRAKES', 'CARB_OBD');

-- CreateEnum
CREATE TYPE "WorkOrderType" AS ENUM ('PREVENTIVE', 'REPAIR', 'BREAKDOWN', 'ROADSIDE', 'TIRE', 'INSPECTION', 'RECALL');

-- CreateEnum
CREATE TYPE "WorkOrderStatus" AS ENUM ('OPEN', 'SCHEDULED', 'IN_PROGRESS', 'WAITING_PARTS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DvirType" AS ENUM ('PRE_TRIP', 'POST_TRIP');

-- CreateEnum
CREATE TYPE "ComplianceDocType" AS ENUM ('AUTO_LIABILITY_INSURANCE', 'CARGO_INSURANCE', 'PHYSICAL_DAMAGE_INSURANCE', 'GENERAL_LIABILITY_INSURANCE', 'OCCUPATIONAL_ACCIDENT', 'UCR', 'IFTA_LICENSE', 'IFTA_RETURN', 'MCS150', 'BOC3', 'W9', 'REGISTRATION', 'IRP_CAB_CARD', 'ANNUAL_DOT_INSPECTION', 'PLATE', 'CARB_OBD_TEST', 'CTC_CERTIFICATE', 'NY_HUT', 'KYU', 'NM_WDT', 'OR_PERMIT', 'LEASE_AGREEMENT', 'CDL', 'MEDICAL_CARD', 'MVR', 'PSP', 'CLEARINGHOUSE_QUERY', 'PRE_EMPLOYMENT_DRUG_TEST', 'DRIVER_APPLICATION', 'OTHER');

-- CreateEnum
CREATE TYPE "DocLifecycle" AS ENUM ('VALID', 'EXPIRING', 'EXPIRED', 'MISSING', 'WAIVED');

-- CreateEnum
CREATE TYPE "DutyStatus" AS ENUM ('OFF_DUTY', 'SLEEPER', 'DRIVING', 'ON_DUTY', 'PERSONAL_CONVEYANCE', 'YARD_MOVE');

-- CreateEnum
CREATE TYPE "HosViolationType" AS ENUM ('DRIVE_11', 'SHIFT_14', 'CYCLE_70', 'BREAK_30', 'FORM_AND_MANNER', 'NO_LOG', 'FALSE_LOG', 'UNASSIGNED_DRIVING');

-- CreateEnum
CREATE TYPE "BasicCategory" AS ENUM ('UNSAFE_DRIVING', 'CRASH_INDICATOR', 'HOS_COMPLIANCE', 'VEHICLE_MAINTENANCE', 'CONTROLLED_SUBSTANCES', 'HAZMAT', 'DRIVER_FITNESS');

-- CreateEnum
CREATE TYPE "ClaimType" AS ENUM ('CARGO', 'AUTO_LIABILITY', 'PHYSICAL_DAMAGE', 'WORKERS_COMP', 'OCC_ACC', 'OTHER');

-- CreateEnum
CREATE TYPE "ClaimStatus" AS ENUM ('REPORTED', 'UNDER_INVESTIGATION', 'LIABILITY_DECISION_PENDING', 'APPROVED_FOR_PAYMENT', 'PAID', 'CLOSED_SETTLED', 'CLOSED_DENIED', 'CLOSED');

-- CreateEnum
CREATE TYPE "CitationStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'REDUCED', 'DISMISSED', 'PAID', 'CONVICTED');

-- CreateEnum
CREATE TYPE "DataQStatus" AS ENUM ('OPEN', 'FOLLOW_UP', 'CORRECTED', 'DENIED', 'CLOSED');

-- CreateEnum
CREATE TYPE "TestType" AS ENUM ('DRUG', 'ALCOHOL');

-- CreateEnum
CREATE TYPE "TestReason" AS ENUM ('PRE_EMPLOYMENT', 'RANDOM', 'POST_ACCIDENT', 'REASONABLE_SUSPICION', 'RETURN_TO_DUTY', 'FOLLOW_UP');

-- CreateEnum
CREATE TYPE "TestResult" AS ENUM ('PENDING', 'NEGATIVE', 'POSITIVE', 'REFUSED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ExpenseCategory" AS ENUM ('FUEL', 'DRIVER_PAY', 'INSURANCE', 'TRUCK_PAYMENT', 'TRAILER_PAYMENT', 'MAINTENANCE', 'TIRES', 'TOLLS', 'PERMITS', 'IFTA_TAX', 'ELD', 'PARKING', 'LUMPER', 'DISPATCH_FEE', 'FACTORING_FEE', 'OTHER');

-- CreateEnum
CREATE TYPE "CostKind" AS ENUM ('FIXED', 'VARIABLE');

-- CreateEnum
CREATE TYPE "FreightInvoiceStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'FACTORED', 'PAID', 'SHORT_PAID', 'DISPUTED', 'WRITTEN_OFF');

-- CreateEnum
CREATE TYPE "ServiceInvoiceStatus" AS ENUM ('DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'VOID');

-- CreateEnum
CREATE TYPE "KpiScope" AS ENUM ('ORGANIZATION', 'TEAM', 'DISPATCHER', 'CARRIER', 'TRUCK', 'DRIVER', 'BROKER');

-- CreateEnum
CREATE TYPE "PeriodType" AS ENUM ('DAY', 'WEEK', 'MONTH', 'QUARTER');

-- CreateEnum
CREATE TYPE "EldProviderType" AS ENUM ('SAMSARA', 'MOTIVE');

-- CreateEnum
CREATE TYPE "ConnectionStatus" AS ENUM ('UNTESTED', 'OK', 'ERROR');

-- CreateEnum
CREATE TYPE "AlertType" AS ENUM ('DETENTION', 'LAYOVER', 'HOS_LOW', 'HOS_VIOLATION', 'PM_DUE', 'PM_OVERDUE', 'DOC_EXPIRING', 'DOC_EXPIRED', 'DVIR_DEFECT', 'EQUIPMENT_RED', 'CSA_THRESHOLD', 'AUTHORITY_CHANGE', 'OVERWEIGHT', 'LATE_RISK', 'MISSING_POD', 'BROKER_CREDIT', 'CLAIM_OPENED', 'COURT_DATE');

-- CreateEnum
CREATE TYPE "AlertSeverity" AS ENUM ('INFO', 'WARNING', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AlertState" AS ENUM ('OPEN', 'ACKNOWLEDGED', 'RESOLVED', 'MUTED');

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'America/Chicago',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "defaultServiceFeePct" DECIMAL(5,2) NOT NULL DEFAULT 5.00,
    "detentionFreeMinutes" INTEGER NOT NULL DEFAULT 120,
    "pmWarningMiles" INTEGER NOT NULL DEFAULT 2000,
    "docWarningDays" INTEGER NOT NULL DEFAULT 30,
    "hosMinDriveBufferMin" INTEGER NOT NULL DEFAULT 60,
    "csaThresholds" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "role" "Role" NOT NULL,
    "status" "UserStatus" NOT NULL DEFAULT 'INVITED',
    "teamId" TEXT,
    "clientCarrierId" TEXT,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "managerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CarrierAssignment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "CarrierAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Carrier" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "legalName" TEXT NOT NULL,
    "dbaName" TEXT,
    "mcNumber" TEXT,
    "usdotNumber" TEXT NOT NULL,
    "status" "CarrierStatus" NOT NULL DEFAULT 'ONBOARDING',
    "authorityStatus" "AuthorityStatus" NOT NULL DEFAULT 'ACTIVE',
    "authorityCheckedAt" TIMESTAMP(3),
    "newEntrant" BOOLEAN NOT NULL DEFAULT false,
    "safetyAuditDueAt" TIMESTAMP(3),
    "billingModel" "ServiceBillingModel" NOT NULL DEFAULT 'PERCENT_OF_GROSS',
    "serviceFeePct" DECIMAL(5,2),
    "flatFeeAmount" DECIMAL(10,2),
    "minWeeklyFeePerTruck" DECIMAL(10,2),
    "safetyPlan" "SafetyServicePlan" NOT NULL DEFAULT 'NONE',
    "safetyPlanFee" DECIMAL(10,2),
    "invoiceDayOfWeek" INTEGER NOT NULL DEFAULT 1,
    "paymentTermsDays" INTEGER NOT NULL DEFAULT 7,
    "factoringCompanyId" TEXT,
    "ownerName" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zip" TEXT,
    "onboardedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Carrier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Truck" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "unitNumber" TEXT NOT NULL,
    "vin" TEXT NOT NULL,
    "make" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "plateNumber" TEXT,
    "plateState" TEXT,
    "ownership" "OwnershipType" NOT NULL DEFAULT 'COMPANY',
    "status" "EquipmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "complianceLight" "ComplianceLight" NOT NULL DEFAULT 'GREEN',
    "complianceReasons" JSONB,
    "complianceAt" TIMESTAMP(3),
    "odometerMiles" INTEGER NOT NULL DEFAULT 0,
    "odometerAt" TIMESTAMP(3),
    "eldProvider" TEXT,
    "eldVehicleId" TEXT,
    "fuelMpg" DECIMAL(4,2),
    "restrictedStates" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Truck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trailer" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "unitNumber" TEXT NOT NULL,
    "vin" TEXT,
    "type" "EquipmentType" NOT NULL,
    "lengthFt" INTEGER NOT NULL DEFAULT 53,
    "plateNumber" TEXT,
    "plateState" TEXT,
    "ownership" "OwnershipType" NOT NULL DEFAULT 'COMPANY',
    "status" "EquipmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "complianceLight" "ComplianceLight" NOT NULL DEFAULT 'GREEN',
    "complianceReasons" JSONB,
    "reeferHours" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trailer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Driver" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "type" "DriverType" NOT NULL DEFAULT 'COMPANY',
    "status" "DriverStatus" NOT NULL DEFAULT 'ACTIVE',
    "payType" "DriverPayType" NOT NULL DEFAULT 'PER_MILE',
    "payRate" DECIMAL(8,4) NOT NULL,
    "cdlNumber" TEXT,
    "cdlState" TEXT,
    "cdlClass" TEXT DEFAULT 'A',
    "endorsements" TEXT[],
    "hireDate" TIMESTAMP(3),
    "terminationDate" TIMESTAMP(3),
    "homeCity" TEXT,
    "homeState" TEXT,
    "eldDriverId" TEXT,
    "complianceLight" "ComplianceLight" NOT NULL DEFAULT 'GREEN',
    "complianceReasons" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Driver_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipmentAssignment" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "coDriverId" TEXT,
    "trailerId" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "EquipmentAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Broker" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mcNumber" TEXT,
    "usdotNumber" TEXT,
    "creditScore" INTEGER,
    "creditCheckedAt" TIMESTAMP(3),
    "avgDaysToPay" DECIMAL(5,1),
    "factoringApproved" BOOLEAN NOT NULL DEFAULT true,
    "doNotUse" BOOLEAN NOT NULL DEFAULT false,
    "doNotUseReason" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Broker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BrokerContact" (
    "id" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "title" TEXT,
    "lanes" TEXT[],

    CONSTRAINT "BrokerContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "LocationType" NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "zip" TEXT,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "avgDwellMinutes" INTEGER,
    "servicesOffered" "PmServiceType"[],
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Load" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "dispatcherId" TEXT NOT NULL,
    "brokerId" TEXT,
    "truckId" TEXT,
    "trailerId" TEXT,
    "driverId" TEXT,
    "coDriverId" TEXT,
    "loadNumber" TEXT NOT NULL,
    "brokerLoadNumber" TEXT,
    "status" "LoadStatus" NOT NULL DEFAULT 'BOOKED',
    "equipmentType" "EquipmentType" NOT NULL,
    "commodity" TEXT,
    "weightLbs" INTEGER,
    "isHazmat" BOOLEAN NOT NULL DEFAULT false,
    "tempMinF" DECIMAL(5,1),
    "tempMaxF" DECIMAL(5,1),
    "linehaulRate" DECIMAL(10,2) NOT NULL,
    "fuelSurcharge" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "accessorialTotal" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "grossRevenue" DECIMAL(10,2) NOT NULL,
    "loadedMiles" INTEGER NOT NULL,
    "deadheadMiles" INTEGER NOT NULL DEFAULT 0,
    "deadheadOrigin" TEXT,
    "bookedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dispatchedAt" TIMESTAMP(3),
    "pickupArrivedAt" TIMESTAMP(3),
    "pickedUpAt" TIMESTAMP(3),
    "deliveryArrivedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "podUploadedAt" TIMESTAMP(3),
    "invoicedAt" TIMESTAMP(3),
    "factoredAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "reloadMinutes" INTEGER,
    "onTimePickup" BOOLEAN,
    "onTimeDelivery" BOOLEAN,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Load_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Stop" (
    "id" TEXT NOT NULL,
    "loadId" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "type" "StopType" NOT NULL,
    "locationId" TEXT NOT NULL,
    "appointmentStart" TIMESTAMP(3) NOT NULL,
    "appointmentEnd" TIMESTAMP(3),
    "isFcfs" BOOLEAN NOT NULL DEFAULT false,
    "arrivedAt" TIMESTAMP(3),
    "departedAt" TIMESTAMP(3),
    "freeTimeMinutes" INTEGER NOT NULL DEFAULT 120,
    "detentionRatePerHour" DECIMAL(8,2) NOT NULL DEFAULT 50,
    "referenceNumbers" TEXT[],
    "notes" TEXT,

    CONSTRAINT "Stop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoadStatusEvent" (
    "id" TEXT NOT NULL,
    "loadId" TEXT NOT NULL,
    "fromStatus" "LoadStatus",
    "toStatus" "LoadStatus" NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT,
    "source" TEXT NOT NULL DEFAULT 'manual',
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "note" TEXT,

    CONSTRAINT "LoadStatusEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Accessorial" (
    "id" TEXT NOT NULL,
    "loadId" TEXT NOT NULL,
    "stopId" TEXT,
    "type" "AccessorialType" NOT NULL,
    "status" "AccessorialStatus" NOT NULL DEFAULT 'TRIGGERED',
    "minutes" INTEGER,
    "amount" DECIMAL(10,2) NOT NULL,
    "triggeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requestedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "evidenceUrl" TEXT,
    "note" TEXT,

    CONSTRAINT "Accessorial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LoadDocument" (
    "id" TEXT NOT NULL,
    "loadId" TEXT NOT NULL,
    "type" "LoadDocType" NOT NULL,
    "status" "DocReviewStatus" NOT NULL DEFAULT 'RECEIVED',
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT,
    "uploadedById" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,

    CONSTRAINT "LoadDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DispatchCheck" (
    "id" TEXT NOT NULL,
    "loadId" TEXT,
    "truckId" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "requestedById" TEXT NOT NULL,
    "result" "CheckResult" NOT NULL,
    "reasons" JSONB NOT NULL,
    "inputs" JSONB NOT NULL,
    "overriddenById" TEXT,
    "overrideReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DispatchCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PmPlan" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "serviceType" "PmServiceType" NOT NULL,
    "intervalMiles" INTEGER,
    "intervalDays" INTEGER,
    "lastServiceAt" TIMESTAMP(3),
    "lastServiceOdometer" INTEGER,
    "nextDueOdometer" INTEGER,
    "nextDueAt" TIMESTAMP(3),
    "active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "PmPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkOrder" (
    "id" TEXT NOT NULL,
    "truckId" TEXT,
    "trailerId" TEXT,
    "type" "WorkOrderType" NOT NULL,
    "status" "WorkOrderStatus" NOT NULL DEFAULT 'OPEN',
    "pmServiceType" "PmServiceType",
    "description" TEXT NOT NULL,
    "vendorName" TEXT,
    "vendorCity" TEXT,
    "vendorState" TEXT,
    "odometer" INTEGER,
    "openedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "downtimeHours" DECIMAL(7,2) NOT NULL DEFAULT 0,
    "laborCost" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "partsCost" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "totalCost" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "isOutOfService" BOOLEAN NOT NULL DEFAULT false,
    "dvirId" TEXT,

    CONSTRAINT "WorkOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dvir" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "trailerId" TEXT,
    "type" "DvirType" NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL,
    "odometer" INTEGER,
    "defectsFound" BOOLEAN NOT NULL DEFAULT false,
    "defects" JSONB,
    "isSafeToOperate" BOOLEAN NOT NULL DEFAULT true,
    "correctedAt" TIMESTAMP(3),
    "certifiedBy" TEXT,
    "source" TEXT NOT NULL DEFAULT 'eld',

    CONSTRAINT "Dvir_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OdometerReading" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "miles" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "source" TEXT NOT NULL DEFAULT 'eld',

    CONSTRAINT "OdometerReading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplianceDocument" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT,
    "truckId" TEXT,
    "trailerId" TEXT,
    "driverId" TEXT,
    "type" "ComplianceDocType" NOT NULL,
    "status" "DocLifecycle" NOT NULL DEFAULT 'VALID',
    "number" TEXT,
    "issuer" TEXT,
    "coverageAmount" DECIMAL(12,2),
    "issuedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "fileUrl" TEXT,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ComplianceDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HosSnapshot" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "dutyStatus" "DutyStatus" NOT NULL,
    "driveRemainingMin" INTEGER NOT NULL,
    "shiftRemainingMin" INTEGER NOT NULL,
    "cycleRemainingMin" INTEGER NOT NULL,
    "breakDueInMin" INTEGER,
    "latitude" DECIMAL(9,6),
    "longitude" DECIMAL(9,6),
    "locationText" TEXT,
    "source" TEXT NOT NULL,

    CONSTRAINT "HosSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HosViolation" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "loadId" TEXT,
    "type" "HosViolationType" NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "durationMin" INTEGER,
    "source" TEXT NOT NULL DEFAULT 'eld',
    "note" TEXT,

    CONSTRAINT "HosViolation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CsaSnapshot" (
    "id" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "capturedAt" TIMESTAMP(3) NOT NULL,
    "powerUnits" INTEGER,
    "drivers" INTEGER,
    "unsafeDrivingPct" DECIMAL(5,2),
    "crashIndicatorPct" DECIMAL(5,2),
    "hosCompliancePct" DECIMAL(5,2),
    "vehicleMaintenancePct" DECIMAL(5,2),
    "controlledSubstancesPct" DECIMAL(5,2),
    "hazmatPct" DECIMAL(5,2),
    "driverFitnessPct" DECIMAL(5,2),
    "alertBasics" "BasicCategory"[],
    "issScore" INTEGER,
    "driverOosRate" DECIMAL(5,2),
    "vehicleOosRate" DECIMAL(5,2),
    "inspections24m" INTEGER,
    "crashes24m" INTEGER,
    "raw" JSONB,

    CONSTRAINT "CsaSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inspection" (
    "id" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "driverId" TEXT,
    "truckId" TEXT,
    "trailerId" TEXT,
    "reportNumber" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "inspectedAt" TIMESTAMP(3) NOT NULL,
    "level" INTEGER NOT NULL,
    "isClean" BOOLEAN NOT NULL DEFAULT false,
    "driverOos" BOOLEAN NOT NULL DEFAULT false,
    "vehicleOos" BOOLEAN NOT NULL DEFAULT false,
    "hazmatOos" BOOLEAN NOT NULL DEFAULT false,
    "bonusAmount" DECIMAL(8,2),
    "fileUrl" TEXT,

    CONSTRAINT "Inspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InspectionViolation" (
    "id" TEXT NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "basic" "BasicCategory" NOT NULL,
    "severityWeight" INTEGER NOT NULL,
    "isOos" BOOLEAN NOT NULL DEFAULT false,
    "unit" TEXT,

    CONSTRAINT "InspectionViolation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Claim" (
    "id" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "driverId" TEXT,
    "loadId" TEXT,
    "claimNumber" TEXT,
    "type" "ClaimType" NOT NULL,
    "status" "ClaimStatus" NOT NULL DEFAULT 'REPORTED',
    "lossDate" TIMESTAMP(3) NOT NULL,
    "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "claimedAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "reserveAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "paidAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "insurer" TEXT,
    "adjuster" TEXT,
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "Claim_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Citation" (
    "id" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "driverId" TEXT,
    "citationNumber" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "issuedAt" TIMESTAMP(3) NOT NULL,
    "violation" TEXT NOT NULL,
    "courtDate" TIMESTAMP(3),
    "status" "CitationStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "result" TEXT,
    "attorneyName" TEXT,
    "attorneyFee" DECIMAL(10,2),
    "fineAmount" DECIMAL(10,2),
    "notes" TEXT,

    CONSTRAINT "Citation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataQCase" (
    "id" TEXT NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "rdrNumber" TEXT,
    "status" "DataQStatus" NOT NULL DEFAULT 'OPEN',
    "filedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "followUpAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "reason" TEXT NOT NULL,

    CONSTRAINT "DataQCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DrugAlcoholTest" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "type" "TestType" NOT NULL,
    "reason" "TestReason" NOT NULL,
    "poolPeriod" TEXT,
    "scheduledAt" TIMESTAMP(3),
    "collectedAt" TIMESTAMP(3),
    "result" "TestResult" NOT NULL DEFAULT 'PENDING',
    "provider" TEXT,

    CONSTRAINT "DrugAlcoholTest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckCostProfile" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "effectiveTo" TIMESTAMP(3),
    "truckPaymentWeekly" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "trailerPaymentWeekly" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "insuranceWeekly" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "eldAndSoftwareWeekly" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "permitsWeekly" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "otherFixedWeekly" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "fuelPricePerGallon" DECIMAL(6,3) NOT NULL,
    "mpg" DECIMAL(4,2) NOT NULL,
    "maintenanceReserveCpm" DECIMAL(6,4) NOT NULL DEFAULT 0.15,
    "tiresCpm" DECIMAL(6,4) NOT NULL DEFAULT 0.03,
    "tollsCpm" DECIMAL(6,4) NOT NULL DEFAULT 0.02,

    CONSTRAINT "TruckCostProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "truckId" TEXT,
    "driverId" TEXT,
    "loadId" TEXT,
    "category" "ExpenseCategory" NOT NULL,
    "kind" "CostKind" NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "gallons" DECIMAL(8,3),
    "incurredAt" TIMESTAMP(3) NOT NULL,
    "vendor" TEXT,
    "state" TEXT,
    "reference" TEXT,
    "source" TEXT NOT NULL DEFAULT 'manual',

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FactoringCompany" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "feePct" DECIMAL(5,2) NOT NULL,
    "recourse" BOOLEAN NOT NULL DEFAULT false,
    "email" TEXT,
    "phone" TEXT,

    CONSTRAINT "FactoringCompany_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FreightInvoice" (
    "id" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "loadId" TEXT NOT NULL,
    "brokerId" TEXT,
    "factoringCompanyId" TEXT,
    "invoiceNumber" TEXT NOT NULL,
    "status" "FreightInvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "amount" DECIMAL(10,2) NOT NULL,
    "factoringFee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "amountReceived" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "submittedAt" TIMESTAMP(3),
    "fundedAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "dueAt" TIMESTAMP(3),

    CONSTRAINT "FreightInvoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServiceInvoice" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "invoiceNumber" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "status" "ServiceInvoiceStatus" NOT NULL DEFAULT 'DRAFT',
    "billingModel" "ServiceBillingModel" NOT NULL,
    "grossBase" DECIMAL(12,2) NOT NULL,
    "feePct" DECIMAL(5,2),
    "activeTrucks" INTEGER,
    "subtotal" DECIMAL(12,2) NOT NULL,
    "adjustments" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(12,2) NOT NULL,
    "issuedAt" TIMESTAMP(3),
    "dueAt" TIMESTAMP(3),
    "paidAt" TIMESTAMP(3),
    "amountPaid" DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT "ServiceInvoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServiceInvoiceLine" (
    "id" TEXT NOT NULL,
    "serviceInvoiceId" TEXT NOT NULL,
    "loadId" TEXT,
    "description" TEXT NOT NULL,
    "quantity" DECIMAL(10,2) NOT NULL DEFAULT 1,
    "unitAmount" DECIMAL(10,2) NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "ServiceInvoiceLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KpiSnapshot" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "scope" "KpiScope" NOT NULL,
    "scopeId" TEXT NOT NULL,
    "periodType" "PeriodType" NOT NULL,
    "periodStart" DATE NOT NULL,
    "metric" TEXT NOT NULL,
    "value" DECIMAL(14,4) NOT NULL,
    "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KpiSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alert" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "type" "AlertType" NOT NULL,
    "severity" "AlertSeverity" NOT NULL,
    "state" "AlertState" NOT NULL DEFAULT 'OPEN',
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "carrierId" TEXT,
    "loadId" TEXT,
    "truckId" TEXT,
    "trailerId" TEXT,
    "driverId" TEXT,
    "assignedRole" "Role",
    "assignedUserId" TEXT,
    "dedupeKey" TEXT NOT NULL,
    "dueAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledgedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "Alert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EldConnection" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "carrierId" TEXT NOT NULL,
    "provider" "EldProviderType" NOT NULL DEFAULT 'SAMSARA',
    "tokenCiphertext" TEXT NOT NULL,
    "tokenLast4" TEXT NOT NULL,
    "status" "ConnectionStatus" NOT NULL DEFAULT 'UNTESTED',
    "lastCheckedAt" TIMESTAMP(3),
    "lastError" TEXT,
    "driverCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EldConnection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_slug_key" ON "Organization"("slug");

-- CreateIndex
CREATE INDEX "User_organizationId_role_idx" ON "User"("organizationId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "User_organizationId_email_key" ON "User"("organizationId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "Team_organizationId_name_key" ON "Team"("organizationId", "name");

-- CreateIndex
CREATE INDEX "CarrierAssignment_carrierId_role_idx" ON "CarrierAssignment"("carrierId", "role");

-- CreateIndex
CREATE UNIQUE INDEX "CarrierAssignment_userId_carrierId_role_key" ON "CarrierAssignment"("userId", "carrierId", "role");

-- CreateIndex
CREATE INDEX "Carrier_organizationId_status_idx" ON "Carrier"("organizationId", "status");

-- CreateIndex
CREATE INDEX "Carrier_mcNumber_idx" ON "Carrier"("mcNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Carrier_organizationId_usdotNumber_key" ON "Carrier"("organizationId", "usdotNumber");

-- CreateIndex
CREATE INDEX "Truck_organizationId_complianceLight_idx" ON "Truck"("organizationId", "complianceLight");

-- CreateIndex
CREATE UNIQUE INDEX "Truck_carrierId_unitNumber_key" ON "Truck"("carrierId", "unitNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Truck_organizationId_vin_key" ON "Truck"("organizationId", "vin");

-- CreateIndex
CREATE UNIQUE INDEX "Trailer_carrierId_unitNumber_key" ON "Trailer"("carrierId", "unitNumber");

-- CreateIndex
CREATE INDEX "Driver_organizationId_status_idx" ON "Driver"("organizationId", "status");

-- CreateIndex
CREATE INDEX "Driver_carrierId_status_idx" ON "Driver"("carrierId", "status");

-- CreateIndex
CREATE INDEX "EquipmentAssignment_truckId_endedAt_idx" ON "EquipmentAssignment"("truckId", "endedAt");

-- CreateIndex
CREATE INDEX "EquipmentAssignment_driverId_endedAt_idx" ON "EquipmentAssignment"("driverId", "endedAt");

-- CreateIndex
CREATE INDEX "Broker_organizationId_name_idx" ON "Broker"("organizationId", "name");

-- CreateIndex
CREATE UNIQUE INDEX "Broker_organizationId_mcNumber_key" ON "Broker"("organizationId", "mcNumber");

-- CreateIndex
CREATE INDEX "Location_organizationId_type_state_idx" ON "Location"("organizationId", "type", "state");

-- CreateIndex
CREATE INDEX "Load_organizationId_status_idx" ON "Load"("organizationId", "status");

-- CreateIndex
CREATE INDEX "Load_carrierId_bookedAt_idx" ON "Load"("carrierId", "bookedAt");

-- CreateIndex
CREATE INDEX "Load_dispatcherId_bookedAt_idx" ON "Load"("dispatcherId", "bookedAt");

-- CreateIndex
CREATE INDEX "Load_truckId_bookedAt_idx" ON "Load"("truckId", "bookedAt");

-- CreateIndex
CREATE INDEX "Load_brokerId_idx" ON "Load"("brokerId");

-- CreateIndex
CREATE UNIQUE INDEX "Load_organizationId_loadNumber_key" ON "Load"("organizationId", "loadNumber");

-- CreateIndex
CREATE INDEX "Stop_locationId_idx" ON "Stop"("locationId");

-- CreateIndex
CREATE UNIQUE INDEX "Stop_loadId_sequence_key" ON "Stop"("loadId", "sequence");

-- CreateIndex
CREATE INDEX "LoadStatusEvent_loadId_occurredAt_idx" ON "LoadStatusEvent"("loadId", "occurredAt");

-- CreateIndex
CREATE INDEX "Accessorial_loadId_status_idx" ON "Accessorial"("loadId", "status");

-- CreateIndex
CREATE INDEX "LoadDocument_loadId_type_idx" ON "LoadDocument"("loadId", "type");

-- CreateIndex
CREATE INDEX "DispatchCheck_loadId_idx" ON "DispatchCheck"("loadId");

-- CreateIndex
CREATE INDEX "DispatchCheck_driverId_createdAt_idx" ON "DispatchCheck"("driverId", "createdAt");

-- CreateIndex
CREATE INDEX "PmPlan_nextDueOdometer_idx" ON "PmPlan"("nextDueOdometer");

-- CreateIndex
CREATE UNIQUE INDEX "PmPlan_truckId_serviceType_key" ON "PmPlan"("truckId", "serviceType");

-- CreateIndex
CREATE INDEX "WorkOrder_truckId_status_idx" ON "WorkOrder"("truckId", "status");

-- CreateIndex
CREATE INDEX "WorkOrder_trailerId_status_idx" ON "WorkOrder"("trailerId", "status");

-- CreateIndex
CREATE INDEX "Dvir_truckId_submittedAt_idx" ON "Dvir"("truckId", "submittedAt");

-- CreateIndex
CREATE INDEX "OdometerReading_truckId_recordedAt_idx" ON "OdometerReading"("truckId", "recordedAt");

-- CreateIndex
CREATE INDEX "ComplianceDocument_organizationId_expiresAt_idx" ON "ComplianceDocument"("organizationId", "expiresAt");

-- CreateIndex
CREATE INDEX "ComplianceDocument_organizationId_status_idx" ON "ComplianceDocument"("organizationId", "status");

-- CreateIndex
CREATE INDEX "HosSnapshot_driverId_capturedAt_idx" ON "HosSnapshot"("driverId", "capturedAt");

-- CreateIndex
CREATE INDEX "HosViolation_driverId_occurredAt_idx" ON "HosViolation"("driverId", "occurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "CsaSnapshot_carrierId_capturedAt_key" ON "CsaSnapshot"("carrierId", "capturedAt");

-- CreateIndex
CREATE INDEX "Inspection_carrierId_inspectedAt_idx" ON "Inspection"("carrierId", "inspectedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Inspection_carrierId_reportNumber_key" ON "Inspection"("carrierId", "reportNumber");

-- CreateIndex
CREATE INDEX "Claim_carrierId_status_idx" ON "Claim"("carrierId", "status");

-- CreateIndex
CREATE INDEX "Citation_courtDate_idx" ON "Citation"("courtDate");

-- CreateIndex
CREATE UNIQUE INDEX "Citation_carrierId_citationNumber_key" ON "Citation"("carrierId", "citationNumber");

-- CreateIndex
CREATE INDEX "DrugAlcoholTest_driverId_poolPeriod_idx" ON "DrugAlcoholTest"("driverId", "poolPeriod");

-- CreateIndex
CREATE INDEX "TruckCostProfile_truckId_effectiveFrom_idx" ON "TruckCostProfile"("truckId", "effectiveFrom");

-- CreateIndex
CREATE INDEX "Expense_carrierId_incurredAt_idx" ON "Expense"("carrierId", "incurredAt");

-- CreateIndex
CREATE INDEX "Expense_truckId_incurredAt_idx" ON "Expense"("truckId", "incurredAt");

-- CreateIndex
CREATE UNIQUE INDEX "FreightInvoice_loadId_key" ON "FreightInvoice"("loadId");

-- CreateIndex
CREATE INDEX "FreightInvoice_status_idx" ON "FreightInvoice"("status");

-- CreateIndex
CREATE UNIQUE INDEX "FreightInvoice_carrierId_invoiceNumber_key" ON "FreightInvoice"("carrierId", "invoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceInvoice_organizationId_invoiceNumber_key" ON "ServiceInvoice"("organizationId", "invoiceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceInvoice_carrierId_periodStart_periodEnd_key" ON "ServiceInvoice"("carrierId", "periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "KpiSnapshot_organizationId_metric_periodStart_idx" ON "KpiSnapshot"("organizationId", "metric", "periodStart");

-- CreateIndex
CREATE UNIQUE INDEX "KpiSnapshot_organizationId_scope_scopeId_periodType_periodS_key" ON "KpiSnapshot"("organizationId", "scope", "scopeId", "periodType", "periodStart", "metric");

-- CreateIndex
CREATE INDEX "Alert_organizationId_dedupeKey_idx" ON "Alert"("organizationId", "dedupeKey");

-- CreateIndex
CREATE INDEX "Alert_organizationId_state_severity_idx" ON "Alert"("organizationId", "state", "severity");

-- CreateIndex
CREATE INDEX "AuditLog_organizationId_entityType_entityId_idx" ON "AuditLog"("organizationId", "entityType", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_organizationId_createdAt_idx" ON "AuditLog"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "EldConnection_organizationId_idx" ON "EldConnection"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "EldConnection_carrierId_provider_key" ON "EldConnection"("carrierId", "provider");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_clientCarrierId_fkey" FOREIGN KEY ("clientCarrierId") REFERENCES "Carrier"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Team" ADD CONSTRAINT "Team_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarrierAssignment" ADD CONSTRAINT "CarrierAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CarrierAssignment" ADD CONSTRAINT "CarrierAssignment_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Carrier" ADD CONSTRAINT "Carrier_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Carrier" ADD CONSTRAINT "Carrier_factoringCompanyId_fkey" FOREIGN KEY ("factoringCompanyId") REFERENCES "FactoringCompany"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Truck" ADD CONSTRAINT "Truck_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trailer" ADD CONSTRAINT "Trailer_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentAssignment" ADD CONSTRAINT "EquipmentAssignment_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentAssignment" ADD CONSTRAINT "EquipmentAssignment_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentAssignment" ADD CONSTRAINT "EquipmentAssignment_coDriverId_fkey" FOREIGN KEY ("coDriverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentAssignment" ADD CONSTRAINT "EquipmentAssignment_trailerId_fkey" FOREIGN KEY ("trailerId") REFERENCES "Trailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Broker" ADD CONSTRAINT "Broker_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrokerContact" ADD CONSTRAINT "BrokerContact_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "Broker"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_dispatcherId_fkey" FOREIGN KEY ("dispatcherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "Broker"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_trailerId_fkey" FOREIGN KEY ("trailerId") REFERENCES "Trailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Load" ADD CONSTRAINT "Load_coDriverId_fkey" FOREIGN KEY ("coDriverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Stop" ADD CONSTRAINT "Stop_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Stop" ADD CONSTRAINT "Stop_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoadStatusEvent" ADD CONSTRAINT "LoadStatusEvent_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoadStatusEvent" ADD CONSTRAINT "LoadStatusEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Accessorial" ADD CONSTRAINT "Accessorial_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LoadDocument" ADD CONSTRAINT "LoadDocument_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispatchCheck" ADD CONSTRAINT "DispatchCheck_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispatchCheck" ADD CONSTRAINT "DispatchCheck_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispatchCheck" ADD CONSTRAINT "DispatchCheck_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispatchCheck" ADD CONSTRAINT "DispatchCheck_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispatchCheck" ADD CONSTRAINT "DispatchCheck_overriddenById_fkey" FOREIGN KEY ("overriddenById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PmPlan" ADD CONSTRAINT "PmPlan_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_trailerId_fkey" FOREIGN KEY ("trailerId") REFERENCES "Trailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkOrder" ADD CONSTRAINT "WorkOrder_dvirId_fkey" FOREIGN KEY ("dvirId") REFERENCES "Dvir"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dvir" ADD CONSTRAINT "Dvir_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dvir" ADD CONSTRAINT "Dvir_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dvir" ADD CONSTRAINT "Dvir_trailerId_fkey" FOREIGN KEY ("trailerId") REFERENCES "Trailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OdometerReading" ADD CONSTRAINT "OdometerReading_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceDocument" ADD CONSTRAINT "ComplianceDocument_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceDocument" ADD CONSTRAINT "ComplianceDocument_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceDocument" ADD CONSTRAINT "ComplianceDocument_trailerId_fkey" FOREIGN KEY ("trailerId") REFERENCES "Trailer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplianceDocument" ADD CONSTRAINT "ComplianceDocument_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HosSnapshot" ADD CONSTRAINT "HosSnapshot_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HosViolation" ADD CONSTRAINT "HosViolation_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CsaSnapshot" ADD CONSTRAINT "CsaSnapshot_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inspection" ADD CONSTRAINT "Inspection_trailerId_fkey" FOREIGN KEY ("trailerId") REFERENCES "Trailer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InspectionViolation" ADD CONSTRAINT "InspectionViolation_inspectionId_fkey" FOREIGN KEY ("inspectionId") REFERENCES "Inspection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Claim" ADD CONSTRAINT "Claim_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Citation" ADD CONSTRAINT "Citation_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataQCase" ADD CONSTRAINT "DataQCase_inspectionId_fkey" FOREIGN KEY ("inspectionId") REFERENCES "Inspection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DrugAlcoholTest" ADD CONSTRAINT "DrugAlcoholTest_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckCostProfile" ADD CONSTRAINT "TruckCostProfile_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Expense" ADD CONSTRAINT "Expense_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FactoringCompany" ADD CONSTRAINT "FactoringCompany_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FreightInvoice" ADD CONSTRAINT "FreightInvoice_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FreightInvoice" ADD CONSTRAINT "FreightInvoice_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FreightInvoice" ADD CONSTRAINT "FreightInvoice_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "Broker"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FreightInvoice" ADD CONSTRAINT "FreightInvoice_factoringCompanyId_fkey" FOREIGN KEY ("factoringCompanyId") REFERENCES "FactoringCompany"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceInvoice" ADD CONSTRAINT "ServiceInvoice_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceInvoice" ADD CONSTRAINT "ServiceInvoice_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceInvoiceLine" ADD CONSTRAINT "ServiceInvoiceLine_serviceInvoiceId_fkey" FOREIGN KEY ("serviceInvoiceId") REFERENCES "ServiceInvoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceInvoiceLine" ADD CONSTRAINT "ServiceInvoiceLine_loadId_fkey" FOREIGN KEY ("loadId") REFERENCES "Load"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KpiSnapshot" ADD CONSTRAINT "KpiSnapshot_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EldConnection" ADD CONSTRAINT "EldConnection_carrierId_fkey" FOREIGN KEY ("carrierId") REFERENCES "Carrier"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Hand-written: exactly one owner per compliance document
ALTER TABLE "ComplianceDocument" ADD CONSTRAINT compliance_doc_one_owner CHECK (
  (("carrierId" IS NOT NULL)::int + ("truckId" IS NOT NULL)::int + ("trailerId" IS NOT NULL)::int + ("driverId" IS NOT NULL)::int) = 1);
-- Hand-written: one open alert per dedupe key
CREATE UNIQUE INDEX alert_open_dedupe ON "Alert"("organizationId","dedupeKey") WHERE state IN ('OPEN','ACKNOWLEDGED');

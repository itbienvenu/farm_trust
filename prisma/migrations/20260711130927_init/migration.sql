-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'FARMER',
    "language" TEXT NOT NULL DEFAULT 'en',
    "subscriptionTier" TEXT NOT NULL DEFAULT 'BASIC',
    "subscriptionExpiresAt" DATETIME,
    "advisorQuestionsThisMonth" INTEGER NOT NULL DEFAULT 0,
    "advisorMonthKey" TEXT NOT NULL DEFAULT '',
    "organizationName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Farm" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "nationalId" TEXT,
    "farmSizeHa" REAL NOT NULL,
    "primaryCrops" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Farm_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Crop" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "clientId" TEXT,
    "type" TEXT NOT NULL,
    "plotSizeHa" REAL NOT NULL,
    "plantingDate" DATETIME NOT NULL,
    "season" TEXT NOT NULL,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "Crop_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Harvest" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "cropId" TEXT,
    "clientId" TEXT,
    "cropType" TEXT NOT NULL,
    "quantityKg" REAL NOT NULL,
    "date" DATETIME NOT NULL,
    "season" TEXT NOT NULL,
    "plotSizeHa" REAL NOT NULL,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "Harvest_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Harvest_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "Crop" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Sale" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "clientId" TEXT,
    "cropType" TEXT NOT NULL,
    "quantityKg" REAL NOT NULL,
    "pricePerKg" REAL NOT NULL,
    "buyerType" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "season" TEXT NOT NULL,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "Sale_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Expense" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "farmId" TEXT NOT NULL,
    "clientId" TEXT,
    "cropType" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "date" DATETIME NOT NULL,
    "season" TEXT NOT NULL,
    "isSample" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "Expense_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "CreditScoreSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "profileCompleteness" INTEGER NOT NULL,
    "recordConsistency" INTEGER NOT NULL,
    "revenueTrend" INTEGER NOT NULL,
    "expenseRatio" INTEGER NOT NULL,
    "diversification" INTEGER NOT NULL,
    "explanationEn" TEXT,
    "explanationRw" TEXT,
    "actionEn" TEXT,
    "actionRw" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CreditScoreSnapshot_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CreditScoreSnapshot_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "farmId" TEXT,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'en',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE INDEX "Farm_userId_idx" ON "Farm"("userId");

-- CreateIndex
CREATE INDEX "Farm_updatedAt_idx" ON "Farm"("updatedAt");

-- CreateIndex
CREATE INDEX "Crop_farmId_updatedAt_idx" ON "Crop"("farmId", "updatedAt");

-- CreateIndex
CREATE INDEX "Crop_farmId_season_idx" ON "Crop"("farmId", "season");

-- CreateIndex
CREATE UNIQUE INDEX "Crop_farmId_clientId_key" ON "Crop"("farmId", "clientId");

-- CreateIndex
CREATE INDEX "Harvest_farmId_updatedAt_idx" ON "Harvest"("farmId", "updatedAt");

-- CreateIndex
CREATE INDEX "Harvest_farmId_season_idx" ON "Harvest"("farmId", "season");

-- CreateIndex
CREATE UNIQUE INDEX "Harvest_farmId_clientId_key" ON "Harvest"("farmId", "clientId");

-- CreateIndex
CREATE INDEX "Sale_farmId_updatedAt_idx" ON "Sale"("farmId", "updatedAt");

-- CreateIndex
CREATE INDEX "Sale_farmId_season_idx" ON "Sale"("farmId", "season");

-- CreateIndex
CREATE UNIQUE INDEX "Sale_farmId_clientId_key" ON "Sale"("farmId", "clientId");

-- CreateIndex
CREATE INDEX "Expense_farmId_updatedAt_idx" ON "Expense"("farmId", "updatedAt");

-- CreateIndex
CREATE INDEX "Expense_farmId_season_idx" ON "Expense"("farmId", "season");

-- CreateIndex
CREATE UNIQUE INDEX "Expense_farmId_clientId_key" ON "Expense"("farmId", "clientId");

-- CreateIndex
CREATE INDEX "CreditScoreSnapshot_farmId_createdAt_idx" ON "CreditScoreSnapshot"("farmId", "createdAt");

-- CreateIndex
CREATE INDEX "CreditScoreSnapshot_userId_createdAt_idx" ON "CreditScoreSnapshot"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ChatMessage_userId_createdAt_idx" ON "ChatMessage"("userId", "createdAt");

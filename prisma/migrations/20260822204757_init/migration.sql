-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'INGENIEUR', 'TECHNICIEN');

-- CreateEnum
CREATE TYPE "ConvoyeurStatut" AS ENUM ('ACTIF', 'EN_MAINTENANCE', 'HORS_SERVICE');

-- CreateEnum
CREATE TYPE "CauseCategorie" AS ENUM ('MAINTENANCE', 'METEO', 'QUALITE', 'AUTRE');

-- CreateEnum
CREATE TYPE "TypeMaintenance" AS ENUM ('CORRECTIVE', 'PREVENTIVE', 'PREDICTIVE');

-- CreateEnum
CREATE TYPE "StatutMaintenance" AS ENUM ('PLANIFIEE', 'EN_COURS', 'TERMINEE', 'ANNULEE');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'TECHNICIEN',
    "refresh_token_hash" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "convoyeurs" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "hall" TEXT NOT NULL,
    "axe" TEXT NOT NULL,
    "quai" TEXT,
    "poste" TEXT,
    "statut" "ConvoyeurStatut" NOT NULL DEFAULT 'ACTIF',
    "date_installation" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "convoyeurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "causes" (
    "id" SERIAL NOT NULL,
    "libelle" TEXT NOT NULL,
    "categorie" "CauseCategorie" NOT NULL DEFAULT 'AUTRE',

    CONSTRAINT "causes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "arrets" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "heure_debut" TIMESTAMP(3) NOT NULL,
    "heure_fin" TIMESTAMP(3) NOT NULL,
    "duree_minutes" INTEGER NOT NULL,
    "convoyeur_id" INTEGER,
    "cause_id" INTEGER,
    "nature" TEXT,
    "navire" TEXT,
    "qualite" TEXT,
    "quai" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "arrets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenances" (
    "id" SERIAL NOT NULL,
    "convoyeur_id" INTEGER NOT NULL,
    "type" "TypeMaintenance" NOT NULL,
    "statut" "StatutMaintenance" NOT NULL DEFAULT 'PLANIFIEE',
    "date_planifiee" TIMESTAMP(3),
    "date_reelle" TIMESTAMP(3),
    "description" TEXT,
    "piece_remplacee" TEXT,
    "cout" DECIMAL(12,2),
    "technicien" TEXT,
    "arret_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintenances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meteo" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "heure" TIMESTAMP(3) NOT NULL,
    "temperature" DOUBLE PRECISION,
    "pluie" DOUBLE PRECISION,
    "vent" DOUBLE PRECISION,
    "humidite" DOUBLE PRECISION,
    "niveau_risque" DOUBLE PRECISION,

    CONSTRAINT "meteo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "predictions" (
    "id" SERIAL NOT NULL,
    "convoyeur_id" INTEGER NOT NULL,
    "risk_score" DOUBLE PRECISION NOT NULL,
    "date_prediction" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "cause_probable" TEXT,
    "recommandation" TEXT,

    CONSTRAINT "predictions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "convoyeurs_code_key" ON "convoyeurs"("code");

-- CreateIndex
CREATE INDEX "convoyeurs_hall_idx" ON "convoyeurs"("hall");

-- CreateIndex
CREATE UNIQUE INDEX "convoyeurs_hall_axe_key" ON "convoyeurs"("hall", "axe");

-- CreateIndex
CREATE UNIQUE INDEX "causes_libelle_key" ON "causes"("libelle");

-- CreateIndex
CREATE INDEX "arrets_date_idx" ON "arrets"("date");

-- CreateIndex
CREATE INDEX "arrets_convoyeur_id_idx" ON "arrets"("convoyeur_id");

-- CreateIndex
CREATE INDEX "arrets_cause_id_idx" ON "arrets"("cause_id");

-- CreateIndex
CREATE INDEX "arrets_date_convoyeur_id_idx" ON "arrets"("date", "convoyeur_id");

-- CreateIndex
CREATE UNIQUE INDEX "maintenances_arret_id_key" ON "maintenances"("arret_id");

-- CreateIndex
CREATE INDEX "maintenances_convoyeur_id_idx" ON "maintenances"("convoyeur_id");

-- CreateIndex
CREATE INDEX "maintenances_statut_idx" ON "maintenances"("statut");

-- CreateIndex
CREATE INDEX "maintenances_type_idx" ON "maintenances"("type");

-- CreateIndex
CREATE INDEX "maintenances_date_planifiee_idx" ON "maintenances"("date_planifiee");

-- CreateIndex
CREATE INDEX "meteo_date_idx" ON "meteo"("date");

-- CreateIndex
CREATE UNIQUE INDEX "meteo_date_heure_key" ON "meteo"("date", "heure");

-- CreateIndex
CREATE INDEX "predictions_convoyeur_id_idx" ON "predictions"("convoyeur_id");

-- CreateIndex
CREATE INDEX "predictions_date_prediction_idx" ON "predictions"("date_prediction");

-- AddForeignKey
ALTER TABLE "arrets" ADD CONSTRAINT "arrets_convoyeur_id_fkey" FOREIGN KEY ("convoyeur_id") REFERENCES "convoyeurs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "arrets" ADD CONSTRAINT "arrets_cause_id_fkey" FOREIGN KEY ("cause_id") REFERENCES "causes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_convoyeur_id_fkey" FOREIGN KEY ("convoyeur_id") REFERENCES "convoyeurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_arret_id_fkey" FOREIGN KEY ("arret_id") REFERENCES "arrets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "predictions" ADD CONSTRAINT "predictions_convoyeur_id_fkey" FOREIGN KEY ("convoyeur_id") REFERENCES "convoyeurs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

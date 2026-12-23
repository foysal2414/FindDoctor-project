CREATE UNIQUE INDEX "DoctorSpecialization_one_primary_per_doctor_key"
    ON "DoctorSpecialization" ("doctorId")
    WHERE "isPrimary" IS TRUE;

CREATE UNIQUE INDEX "DoctorChamber_one_primary_per_doctor_key"
    ON "DoctorChamber" ("doctorId")
    WHERE "isPrimary" IS TRUE;

CREATE UNIQUE INDEX "HospitalLocation_one_primary_per_hospital_key"
    ON "HospitalLocation" ("hospitalId")
    WHERE "isPrimary" IS TRUE;

CREATE UNIQUE INDEX "PharmacyLocation_one_primary_per_pharmacy_key"
    ON "PharmacyLocation" ("pharmacyId")
    WHERE "isPrimary" IS TRUE;

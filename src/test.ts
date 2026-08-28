import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import prisma from "./lib/prisma";
import {
  bookAppointment,
  cancelAllPatientAppointments,
  deleteAppointment,
  getAppointmentFull,
  getDoctorUpcomingAppointments,
  setAppointmentStatus,
} from "./appointments";
import { createDoctor, deleteDoctor, getDoctor, listDoctorsBySpecialty } from "./doctors";
import { createPatient, deletePatient, getPatient, searchPatients, updatePatientPhone } from "./patients";

async function main() {
  const suffix = Date.now();
  console.log("── Patients ──────────────────────────");
  const patient = await createPatient({ name: "Test Patient", email: `test.patient.${suffix}@example.com`, phone: "555-0199" });
  console.log(await getPatient(patient.id));
  console.log(await updatePatientPhone(patient.id, "555-0200"));
  console.log(await searchPatients("Test Patient"));

  console.log("── Doctors ───────────────────────────");
  const doctor = await createDoctor({ name: "Test Doctor", specialty: "Cardiology", email: `test.doctor.${suffix}@example.com` });
  console.log(await getDoctor(doctor.id));
  console.log(await listDoctorsBySpecialty("Cardio"));

  console.log("── Appointments ──────────────────────");
  const appointment = await bookAppointment(patient.id, doctor.id, new Date("2030-02-01T09:00:00Z"), "Test appointment");
  console.log(appointment);
  console.log(await getAppointmentFull(appointment.id));
  console.log(await getDoctorUpcomingAppointments(doctor.id));
  try {
    await deleteDoctor(doctor.id);
    throw new Error("Expected doctor deletion to be restricted");
  } catch (error: unknown) {
    if (!(error instanceof PrismaClientKnownRequestError) || error.code !== "P2003") {
      throw error;
    }
    console.log("Doctor deletion correctly restricted by appointment foreign key");
  }
  console.log(await setAppointmentStatus(appointment.id, "completed"));
  const scheduledAppointment = await bookAppointment(patient.id, doctor.id, new Date("2030-02-02T09:00:00Z"));
  console.log(`Cancelled appointments: ${await cancelAllPatientAppointments(patient.id)}`);
  console.log(await deleteAppointment(appointment.id));

  console.log("── Cleanup ───────────────────────────");
  await deletePatient(patient.id);
  await deleteDoctor(doctor.id);
  const deletedAppointment = await prisma.appointment.findUnique({ where: { id: scheduledAppointment.id } });
  if (deletedAppointment !== null) {
    throw new Error("Patient deletion did not cascade to appointments");
  }
  console.log("Patient cascade and doctor cleanup verified");
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
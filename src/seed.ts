import prisma from "./lib/prisma";

async function main() {
  await prisma.appointment.deleteMany();
  await prisma.patient.deleteMany();
  await prisma.doctor.deleteMany();

  const priya = await prisma.doctor.create({
    data: {
      name: "Dr. Priya Sharma",
      specialty: "Cardiology",
      email: "priya.sharma@hospital.example",
    },
  });
  const vikram = await prisma.doctor.create({
    data: {
      name: "Dr. Vikram Rao",
      specialty: "Neurology",
      email: "vikram.rao@hospital.example",
    },
  });
  const aditi = await prisma.patient.create({
    data: { name: "Aditi Mehra", email: "aditi.mehra@hospital.example", phone: "555-0101" },
  });
  const rahul = await prisma.patient.create({
    data: { name: "Rahul Singh", email: "rahul.singh@hospital.example", phone: "555-0102" },
  });

  await prisma.appointment.createMany({
    data: [
      { patientId: aditi.id, doctorId: priya.id, appointmentDate: new Date("2030-01-15T09:00:00Z"), notes: "Routine consultation" },
      { patientId: rahul.id, doctorId: vikram.id, appointmentDate: new Date("2030-01-16T10:00:00Z"), notes: "Follow-up visit" },
    ],
  });
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
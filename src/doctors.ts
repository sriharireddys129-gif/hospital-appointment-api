import prisma from "./lib/prisma";

export function createDoctor(data: { name: string; specialty: string; email: string }) {
  return prisma.doctor.create({ data });
}

export async function getDoctor(id: number) {
  const doctor = await prisma.doctor.findUnique({ where: { id } });
  if (!doctor) {
    throw new Error("Doctor not found");
  }
  return doctor;
}

export function listDoctorsBySpecialty(specialty: string) {
  return prisma.doctor.findMany({
    where: { specialty: { contains: specialty } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, specialty: true, email: true },
  });
}

export function deleteDoctor(id: number) {
  return prisma.doctor.delete({ where: { id } });
}
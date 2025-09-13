import React from "react";
import { motion } from "framer-motion";

export default function DoctorPrescriptions() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="px-4 py-6 sm:px-0"
        >
          <h1 className="text-3xl font-bold text-gray-900">Prescriptions</h1>
          <p className="mt-2 text-gray-600">
            Manage prescriptions for your patients.
          </p>
        </motion.div>
      </div>
    </div>
  );
}

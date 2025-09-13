import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShieldExclamationIcon } from "@heroicons/react/24/outline";

export default function Unauthorized() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <ShieldExclamationIcon className="mx-auto h-24 w-24 text-red-500 mb-8" />

        <h1 className="text-6xl font-bold text-gray-900">403</h1>
        <h2 className="text-2xl font-semibold text-gray-700 mt-4">
          Unauthorized Access
        </h2>
        <p className="text-gray-600 mt-2">
          You don't have permission to access this resource.
        </p>

        <div className="mt-8">
          <Link
            to="/"
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Go Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

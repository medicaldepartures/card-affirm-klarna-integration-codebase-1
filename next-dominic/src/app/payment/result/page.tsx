'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const resultCode = searchParams.get('resultCode');
  const sessionResult = searchParams.get('sessionResult');

  const isSuccess = resultCode === 'Authorised';
  const isPending = resultCode === 'Pending' || resultCode === 'Received';
  const isFailed = resultCode === 'Refused' || resultCode === 'Cancelled' || resultCode === 'Error';

  return (
    <div className="min-h-screen p-8 bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {isSuccess && (
            <div className="text-center">
              <div className="mb-4 text-green-600">
                <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-green-600 mb-2">Payment Successful!</h1>
              <p className="text-gray-600 mb-6">Your payment has been processed successfully.</p>
            </div>
          )}

          {isPending && (
            <div className="text-center">
              <div className="mb-4 text-yellow-600">
                <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-yellow-600 mb-2">Payment Pending</h1>
              <p className="text-gray-600 mb-6">Your payment is being processed. You will receive a confirmation shortly.</p>
            </div>
          )}

          {isFailed && (
            <div className="text-center">
              <div className="mb-4 text-red-600">
                <svg className="w-20 h-20 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-3xl font-bold text-red-600 mb-2">Payment Failed</h1>
              <p className="text-gray-600 mb-6">Unfortunately, your payment could not be processed.</p>
            </div>
          )}

          {!resultCode && (
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-600 mb-2">No Payment Result</h1>
              <p className="text-gray-600 mb-6">No payment information available.</p>
            </div>
          )}

          <div className="mt-6 p-4 bg-gray-50 rounded">
            <h3 className="font-semibold mb-2">Payment Details:</h3>
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Result Code:</dt>
                <dd className="font-medium">{resultCode || 'N/A'}</dd>
              </div>
              {sessionResult && (
                <div className="flex justify-between">
                  <dt className="text-gray-600">Session Result:</dt>
                  <dd className="font-medium text-xs break-all">{sessionResult}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="mt-6 flex gap-4 justify-center">
            <Link
              href="/"
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Back to Home
            </Link>
            {isFailed && (
              <Link
                href="/payment"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentResult() {
  return (
    <Suspense fallback={
      <div className="min-h-screen p-8 bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <PaymentResultContent />
    </Suspense>
  );
}

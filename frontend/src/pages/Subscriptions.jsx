import React, { useState } from 'react';
import MilkSubscription from './MilkSubscription';
import MySubscriptions from './MySubscriptions';

const Subscriptions = () => {
  const [tab, setTab] = useState('milk');
  return (
    <div className="max-w-3xl mx-auto mt-8 p-4 bg-white rounded shadow">
      <div className="flex gap-4 mb-6">
        <button
          className={`px-4 py-2 rounded font-semibold ${tab === 'milk' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => setTab('milk')}
        >
          Milk Subscription
        </button>
        <button
          className={`px-4 py-2 rounded font-semibold ${tab === 'my' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => setTab('my')}
        >
          My Subscriptions
        </button>
      </div>
      {tab === 'milk' ? <MilkSubscription /> : <MySubscriptions />}
    </div>
  );
};

export default Subscriptions;
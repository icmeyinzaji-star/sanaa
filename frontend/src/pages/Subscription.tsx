import { Link } from 'react-router-dom';
import { Check, Star, Zap, Crown } from 'lucide-react';

export default function Subscription() {
  const plans = [
    {
      name: 'Basic',
      price: 9.99,
      period: 'month',
      icon: Star,
      features: [
        'Access to all videos',
        'HD quality streaming',
        'Watch on 1 device',
        'Limited ads',
      ],
      popular: false,
    },
    {
      name: 'Premium',
      price: 14.99,
      period: 'month',
      icon: Zap,
      features: [
        'Access to all videos',
        '4K Ultra HD quality',
        'Watch on 3 devices',
        'No ads',
        'Download for offline',
        'Early access to new content',
      ],
      popular: true,
    },
    {
      name: 'Family',
      price: 19.99,
      period: 'month',
      icon: Crown,
      features: [
        'Access to all videos',
        '4K Ultra HD quality',
        'Watch on 5 devices',
        'No ads',
        'Download for offline',
        'Early access to new content',
        'Family sharing',
        'Parental controls',
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Unlock unlimited access to thousands of videos, movies, and exclusive content.
            Cancel anytime.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <div
                key={plan.name}
                className={`relative rounded-2xl p-8 ${
                  plan.popular
                    ? 'bg-gradient-to-br from-red-500/20 to-pink-500/20 border-2 border-red-500'
                    : 'bg-gray-800/50 border border-gray-700'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="px-4 py-1 bg-gradient-to-r from-red-500 to-pink-500 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 mx-auto rounded-xl flex items-center justify-center mb-4 ${
                    plan.popular ? 'bg-red-500/20' : 'bg-gray-700'
                  }`}>
                    <Icon className={`w-8 h-8 ${plan.popular ? 'text-red-500' : 'text-gray-400'}`} />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-gray-400 ml-2">/{plan.period}</span>
                  </div>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className={`w-5 h-5 flex-shrink-0 ${
                        plan.popular ? 'text-red-500' : 'text-green-500'
                      }`} />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:opacity-90'
                      : 'bg-gray-700 hover:bg-gray-600'
                  }`}
                >
                  Get Started
                </button>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {[
              {
                question: 'Can I cancel my subscription anytime?',
                answer: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period.',
              },
              {
                question: 'What payment methods do you accept?',
                answer: 'We accept all major credit cards, PayPal, and various local payment methods depending on your region.',
              },
              {
                question: 'Can I change my plan later?',
                answer: 'Absolutely! You can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.',
              },
              {
                question: 'Is there a free trial?',
                answer: 'Yes, we offer a 7-day free trial for new users. You can explore all features before committing to a paid plan.',
              },
            ].map((faq, index) => (
              <div key={index} className="bg-gray-800/50 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-2">{faq.question}</h3>
                <p className="text-gray-400">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="text-gray-400 mb-4">
            Ready to start watching? Join millions of viewers today.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg font-semibold text-lg hover:opacity-90 transition-opacity"
          >
            Start Free Trial
          </Link>
        </div>
      </div>
    </div>
  );
}

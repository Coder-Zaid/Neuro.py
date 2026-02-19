import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, ShieldCheck, BarChart, MessageSquare, Brain, Copy, Lock, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HeroGeometric } from '@/components/ui/shape-landing-hero';
import { GlassFilter } from '@/components/ui/liquid-glass';
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid';
const StatCard = ({ icon, value, label, delay }: { icon: React.ReactNode; value: string; label: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="bg-white/5 border border-white/10 rounded-xl p-6 text-center backdrop-blur-lg"
  >
    <div className="text-indigo mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-indigo/10 mb-4">
      {icon}
    </div>
    <p className="text-4xl font-bold text-white">{value}</p>
    <p className="text-sm text-gray-400 mt-1">{label}</p>
  </motion.div>
);
const FeatureCard = ({ icon, title, description, delay }: { icon: React.ReactNode; title: string; description: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className="bg-white/5 border border-white/10 rounded-xl p-8"
  >
    <div className="flex items-center space-x-4 mb-4">
      <div className="text-teal w-10 h-10 flex-shrink-0">{icon}</div>
      <h3 className="text-xl font-semibold text-white">{title}</h3>
    </div>
    <p className="text-gray-400">{description}</p>
  </motion.div>
);
export function HomePage() {
  return (
    <div className="w-full text-white overflow-y-auto bg-gradient-to-br from-charcoal to-charcoal/90">
      <GlassFilter />
      {/* Hero Section with Geometric Shapes */}
      <div className="relative min-h-screen">
        <HeroGeometric
          badge="Neuro.py"
          title1="Find Clarity"
          title2="in the Chaos"
        />
        {/* CTA Button Overlay with Glass Effect */}
        <div className="absolute inset-0 flex items-end justify-center pb-24 pointer-events-none z-20">
          <div className="text-center max-w-2xl mx-auto px-4 pointer-events-auto">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 2.2 }}
              className="text-base sm:text-lg text-white/90 mb-8 leading-relaxed drop-shadow-lg"
            >
              A safe, non-judgmental space for neurodivergent minds to untangle thoughts, understand emotions, and communicate with confidence.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 2.5 }}
            >
              {/* Glass Effect Button */}
              <div
                className="relative inline-block"
                style={{
                  boxShadow: "0 6px 6px rgba(0, 0, 0, 0.2), 0 0 20px rgba(0, 0, 0, 0.1)",
                }}
              >
                <Link to="/chat" className="block">
                  <div
                    className="relative flex font-semibold overflow-hidden text-white cursor-pointer transition-all duration-700 rounded-3xl px-10 py-6 hover:px-11 hover:py-7 hover:rounded-4xl group"
                    style={{
                      transitionTimingFunction: "cubic-bezier(0.175, 0.885, 0.32, 2.2)",
                    }}
                  >
                    {/* Glass Layers */}
                    <div
                      className="absolute inset-0 z-0 overflow-hidden rounded-3xl"
                      style={{
                        backdropFilter: "blur(3px)",
                        filter: "url(#glass-distortion)",
                        isolation: "isolate",
                      }}
                    />
                    <div
                      className="absolute inset-0 z-10 rounded-3xl"
                      style={{ background: "rgba(255, 255, 255, 0.25)" }}
                    />
                    <div
                      className="absolute inset-0 z-20 rounded-3xl overflow-hidden"
                      style={{
                        boxShadow:
                          "inset 2px 2px 1px 0 rgba(255, 255, 255, 0.5), inset -1px -1px 1px 1px rgba(255, 255, 255, 0.5)",
                      }}
                    />

                    {/* Content */}
                    <div className="relative z-30 flex items-center justify-center gap-2 transition-all duration-700 group-hover:scale-95">
                      <span className="text-lg font-semibold">Start Your Session</span>
                      <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Statistics Section */}
        <section className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <StatCard icon={<BarChart size={24} />} value="1 in 7" label="People are neurodivergent worldwide" delay={0.2} />
            <StatCard icon={<Zap size={24} />} value="40%" label="Higher creativity reported in adults with ADHD" delay={0.4} />
            <StatCard icon={<ShieldCheck size={24} />} value="100%" label="Private & Secure Conversations" delay={0.6} />
          </div>
        </section>
        {/* Features Section */}
        <section className="py-24">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Your Personal Thought Clarifier</h2>
            <p className="mt-4 max-w-2xl mx-auto text-gray-400">
              Neuro.py is more than just a chatbot. It's a tool designed to empower you.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            <FeatureCard
              icon={<Zap size={40} />}
              title="Instant Clarity"
              description="Transform scattered thoughts into clear, concise messages you can share with others."
              delay={0.2}
            />
            <FeatureCard
              icon={<ShieldCheck size={40} />}
              title="Emotion Insight"
              description="Gently identify underlying emotions like anxiety or overstimulation to build self-awareness."
              delay={0.4}
            />
            <FeatureCard
              icon={<BarChart size={40} />}
              title="Judgment-Free Zone"
              description="Express yourself freely without fear of criticism. Our AI is trained to listen with empathy."
              delay={0.6}
            />
          </div>

          {/* Bento Grid Section */}
          <div className="mt-20">
            <BentoGrid className="lg:grid-rows-4 auto-rows-[18rem]">
              <BentoCard
                name="AI-Powered Conversations"
                className="lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-3"
                background={
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-purple-900/40 blur-3xl" />
                }
                Icon={MessageSquare}
                description="Engage in natural, flowing conversations with an AI that truly understands neurodivergent communication styles."
                href="/chat"
                cta="Start Chatting"
              />
              <BentoCard
                name="Thought Organization"
                className="lg:col-start-2 lg:col-end-3 lg:row-start-1 lg:row-end-2"
                background={
                  <div className="absolute inset-0 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 blur-3xl" />
                }
                Icon={Brain}
                description="Break down complex thoughts into manageable pieces and see patterns in your thinking."
                href="/chat"
                cta="Explore"
              />
              <BentoCard
                name="Copy & Share"
                className="lg:col-start-3 lg:col-end-4 lg:row-start-1 lg:row-end-2"
                background={
                  <div className="absolute inset-0 bg-gradient-to-br from-rose-500/20 to-pink-500/20 blur-3xl" />
                }
                Icon={Copy}
                description="Easily copy clarified messages to share with friends, family, or colleagues."
                href="/chat"
                cta="Learn More"
              />
              <BentoCard
                name="Session History"
                className="lg:col-start-2 lg:col-end-3 lg:row-start-2 lg:row-end-4"
                background={
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-orange-500/20 blur-3xl" />
                }
                Icon={Clock}
                description="Access previous conversations anytime. Your chat history is automatically saved and organized."
                href="/chat"
                cta="View Sessions"
              />
              <BentoCard
                name="Private & Secure"
                className="lg:col-start-1 lg:col-end-2 lg:row-start-3 lg:row-end-4"
                background={
                  <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20 blur-3xl" />
                }
                Icon={Lock}
                description="Your conversations are completely private. We prioritize your security and confidentiality."
                href="/chat"
                cta="Learn More"
              />
              <BentoCard
                name="Smart Suggestions"
                className="lg:col-start-3 lg:col-end-4 lg:row-start-2 lg:row-end-4"
                background={
                  <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-purple-500/20 blur-3xl" />
                }
                Icon={Sparkles}
                description="Get intelligent prompts and suggestions to help articulate complex feelings and ideas."
                href="/chat"
                cta="Try Now"
              />
            </BentoGrid>
          </div>
        </section>
      </div>
    </div>
  );
}

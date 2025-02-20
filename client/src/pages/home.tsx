import { motion } from "framer-motion";
import { Terminal } from "lucide-react";
import { MatrixBackground } from "@/components/matrix-background";
import { PasswordForm } from "@/components/password-form";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { AnimatedText } from "@/components/ui/animated-text";

export default function Home() {
  const { playHover } = useSoundEffects();

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      <MatrixBackground />
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <motion.div 
            whileHover={{ scale: 1.05 }}
            onHoverStart={playHover}
            className="inline-block"
          >
            <Terminal className="w-16 h-16 text-primary mb-4" />
          </motion.div>
          
          <AnimatedText
            text="CYBERPUNK WORDLIST GENERATOR"
            className="text-4xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500"
          />
          
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Generate custom wordlists based on personal information using advanced algorithms and l33t speak conversions
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="max-w-4xl mx-auto backdrop-blur-lg bg-black/30 border border-primary/20 rounded-lg shadow-2xl">
            <div className="p-6">
              <PasswordForm />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

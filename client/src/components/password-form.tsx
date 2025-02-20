import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Save, Loader2 } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { generateWordlist } from "@/lib/password-generator";
import { useSoundEffects } from "@/hooks/use-sound-effects";

const formSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  username: z.string().min(1),
  nicknames: z.string(),
  birthDate: z.string(),
  favoritePersons: z.string(),
  favoriteMovies: z.string(),
  favoriteColors: z.string(),
  useLeetSpeak: z.boolean(),
  useSpecialChars: z.boolean(),
  useReverse: z.boolean(),
});

export function PasswordForm() {
  const [wordlist, setWordlist] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const { playClick, playSuccess } = useSoundEffects();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      username: "",
      nicknames: "",
      birthDate: "",
      favoritePersons: "",
      favoriteMovies: "",
      favoriteColors: "",
      useLeetSpeak: true,
      useSpecialChars: true,
      useReverse: true,
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    playClick();
    setIsGenerating(true);
    setProgress(0);

    // Clear previous wordlist
    setWordlist([]);

    // Use setTimeout to allow the UI to update before heavy computation
    setTimeout(() => {
      try {
        // Generate wordlist
        const generated = generateWordlist({
          ...values,
          nicknames: values.nicknames.split(",").map(s => s.trim()),
          favoritePersons: values.favoritePersons.split(",").map(s => s.trim()),
          favoriteMovies: values.favoriteMovies.split(",").map(s => s.trim()),
          favoriteColors: values.favoriteColors.split(",").map(s => s.trim()),
        });

        // Simulate progress updates
        let currentProgress = 0;
        const progressInterval = setInterval(() => {
          currentProgress += 10;
          setProgress(currentProgress);
          if (currentProgress >= 100) {
            clearInterval(progressInterval);
            setWordlist(generated);
            setIsGenerating(false);
            playSuccess();
          }
        }, 100);
      } catch (error) {
        console.error('Error generating wordlist:', error);
        setIsGenerating(false);
      }
    }, 100);
  };

  const downloadWordlist = () => {
    playSuccess();
    const blob = new Blob([wordlist.join("\n")], { type: "text/plain" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wordlist.txt";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Doe" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="johndoe" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="birthDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Birth Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="nicknames"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nicknames (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="johnny,j-dog" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="favoritePersons"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Favorite Persons (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="jane,bob" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="favoriteMovies"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Favorite Movies (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="matrix,avatar" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="favoriteColors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Favorite Colors (comma-separated)</FormLabel>
                  <FormControl>
                    <Input placeholder="blue,red" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <FormField
              control={form.control}
              name="useLeetSpeak"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel>L33t Speak</FormLabel>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="useSpecialChars"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel>Special Characters</FormLabel>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="useReverse"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <FormLabel>Reverse Words</FormLabel>
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating ({progress}%)...
              </>
            ) : (
              'Generate Wordlist'
            )}
          </Button>
        </form>
      </Form>

      <AnimatePresence>
        {wordlist.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="p-4 bg-black/50 border-primary/20">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                  Generated {wordlist.length.toLocaleString()} words
                </h3>
                <Button onClick={downloadWordlist} size="sm">
                  <Save className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </div>
              <div className="max-h-60 overflow-auto font-mono text-sm">
                {wordlist.slice(0, 100).map((word, index) => (
                  <div key={index} className="py-1 border-b border-primary/10">
                    {word}
                  </div>
                ))}
                {wordlist.length > 100 && (
                  <div className="py-2 text-center text-muted-foreground">
                    + {(wordlist.length - 100).toLocaleString()} more words...
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
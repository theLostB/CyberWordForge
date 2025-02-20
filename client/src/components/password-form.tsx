import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Save, Loader2, Database } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateWordlistChunks } from "@/lib/password-generator";
import { useSoundEffects } from "@/components/sound-effects";

const LIST_SIZES = {
  small: { name: "Small", target: 1000, description: "~1,000 passwords" },
  medium: { name: "Medium", target: 10000, description: "~10,000 passwords" },
  big: { name: "Big", target: 50000, description: "~50,000 passwords" },
  large: { name: "Large", target: 100000, description: "~100,000 passwords if possible" },
  larger: { name: "Larger", target: 1000000, description: "~1 million passwords if possible" },
  largest: { name: "Largest", target: 10000000, description: "~10 million passwords if possible" }
} as const;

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
  usePatterns: z.boolean(),
  pattern: z.string().optional(),
  listSize: z.enum(["small", "medium", "big", "large", "larger", "largest"]).default("medium"),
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
      usePatterns: false, // Added default value for usePatterns
      listSize: "medium",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      playClick();
      setIsGenerating(true);
      setProgress(0);
      setWordlist([]);

      const formattedValues = {
        ...values,
        nicknames: values.nicknames.split(",").map(s => s.trim()).filter(Boolean),
        favoritePersons: values.favoritePersons.split(",").map(s => s.trim()).filter(Boolean),
        favoriteMovies: values.favoriteMovies.split(",").map(s => s.trim()).filter(Boolean),
        favoriteColors: values.favoriteColors.split(",").map(s => s.trim()).filter(Boolean),
      };

      const targetSize = LIST_SIZES[values.listSize].target;
      const generator = generateWordlistChunks(formattedValues);
      const allPasswords: string[] = [];
      let chunkCount = 0;
      const estimatedChunks = Math.ceil(targetSize / 1000);

      const processNextChunk = () => {
        const result = generator.next();
        if (!result.done && result.value && allPasswords.length < targetSize) {
          allPasswords.push(...result.value);
          chunkCount++;
          setProgress(Math.min(Math.round((chunkCount / estimatedChunks) * 100), 99));
          setTimeout(processNextChunk, 0);
        } else {
          const uniquePasswords = Array.from(new Set(allPasswords));
          const finalList = uniquePasswords.slice(0, targetSize);
          setWordlist(finalList);
          setProgress(100);
          setIsGenerating(false);
          playSuccess();
        }
      };

      processNextChunk();
    } catch (error) {
      console.error('Error generating wordlist:', error);
      setIsGenerating(false);
      setProgress(0);
    }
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
                    <Input placeholder="Enter first name..." className="placeholder:text-muted-foreground/50" {...field} />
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
                    <Input placeholder="Enter last name..." className="placeholder:text-muted-foreground/50" {...field} />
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
                    <Input placeholder="Enter username..." className="placeholder:text-muted-foreground/50" {...field} />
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
                    <Input placeholder="johnny, j-dog..." className="placeholder:text-muted-foreground/50" {...field} />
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
                    <Input placeholder="jane, bob..." className="placeholder:text-muted-foreground/50" {...field} />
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
                    <Input placeholder="matrix, avatar..." className="placeholder:text-muted-foreground/50" {...field} />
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
                    <Input placeholder="blue, red..." className="placeholder:text-muted-foreground/50" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="listSize"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Wordlist Size</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.entries(LIST_SIZES).map(([key, { name, description }]) => (
                        <SelectItem key={key} value={key}>
                          <span className="font-medium">{name}</span>
                          <span className="ml-2 text-muted-foreground">({description})</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose the size of your wordlist. Larger lists will take longer to generate.
                  </FormDescription>
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-black/20">
            <h3 className="col-span-full text-lg font-semibold mb-2">Advanced Options</h3>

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
                  <div>
                    <FormLabel>L33t Speak</FormLabel>
                    <FormDescription>Use advanced character substitutions</FormDescription>
                  </div>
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
                  <div>
                    <FormLabel>Special Characters</FormLabel>
                    <FormDescription>Add special characters to variations</FormDescription>
                  </div>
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
                  <div>
                    <FormLabel>Reverse Words</FormLabel>
                    <FormDescription>Include reversed word variations</FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="usePatterns"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-2">
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div>
                    <FormLabel>Use Patterns</FormLabel>
                    <FormDescription>Enable pattern-based generation</FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </div>

          {form.watch("usePatterns") && (
            <div className="mb-4">
              <FormField
                control={form.control}
                name="pattern"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Custom Pattern (comma-separated)</FormLabel>
                    <FormControl>
                      <Input 
                        {...field}
                        placeholder="[A-Z]{2}[0-9]{4}, [a-z]{3}[!@#]{1}"
                        className="placeholder:text-muted-foreground/50"
                      />
                    </FormControl>
                    <FormDescription>
                      Enter patterns for password generation (e.g., [A-Z]{2}[0-9]{4})
                    </FormDescription>
                  </FormItem>
                )}
              />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isGenerating}>
            {isGenerating ? (
              <motion.div
                className="flex items-center"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                <Database className="mr-2 h-4 w-4 animate-pulse" />
                Generating ({progress}%)...
              </motion.div>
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

function PasswordPattern() {
  //  Implementation of the password pattern component would go here.  This is a placeholder.
  return <div>Password Pattern Component (Implementation Needed)</div>;
}
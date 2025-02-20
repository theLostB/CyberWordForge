import { useState } from "react";
import { motion } from "framer-motion";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Save } from "lucide-react";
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

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    playClick();
    const generated = generateWordlist({
      ...values,
      nicknames: values.nicknames.split(","),
      favoritePersons: values.favoritePersons.split(","),
      favoriteMovies: values.favoriteMovies.split(","),
      favoriteColors: values.favoriteColors.split(","),
    });
    setWordlist(generated);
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

          <Button type="submit" className="w-full">
            Generate Wordlist
          </Button>
        </form>
      </Form>

      {wordlist.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-4 bg-black/50 border-primary/20">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Generated {wordlist.length} words
              </h3>
              <Button onClick={downloadWordlist} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
            <div className="max-h-60 overflow-auto font-mono text-sm">
              {wordlist.map((word, index) => (
                <div key={index} className="py-1 border-b border-primary/10">
                  {word}
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

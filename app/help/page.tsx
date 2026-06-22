import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function HelpPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl min-h-[calc(100vh-16rem)]">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold font-heading mb-4">How can we help?</h1>
        <p className="text-muted-foreground">Find answers to common questions or reach out to our team.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <section>
          <h2 className="text-2xl font-bold font-heading mb-6">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Is Lunebook free to use?</AccordionTrigger>
              <AccordionContent>
                Yes, Lunebook is completely free to use. You can read public domain books and track your reading progress without any cost.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>How do I download books for offline reading?</AccordionTrigger>
              <AccordionContent>
                When viewing a book's detail page, click the "Download" button. The book will be saved to your device's local storage and can be accessed from the "Downloads" tab in your Library, even without an internet connection.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>Can I upload my own EPUB files?</AccordionTrigger>
              <AccordionContent>
                Currently, Lunebook focuses on the Open Library integration. Personal EPUB uploads are on our roadmap for a future update.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-4">
              <AccordionTrigger>How do the AI recommendations work?</AccordionTrigger>
              <AccordionContent>
                Our recommendation engine analyzes your saved books and reading history to suggest genres and authors you might enjoy.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>

        <section className="p-6 border rounded-2xl bg-card h-fit">
          <h2 className="text-2xl font-bold font-heading mb-6">Contact Us</h2>
          <form className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" placeholder="Your Name" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="your@email.com" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" placeholder="How can we help you?" className="min-h-[120px]" />
            </div>
            <Button className="w-full">Send Message</Button>
          </form>
        </section>
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BookOpen, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function Home() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      <section 
        className="relative flex-1 flex flex-col items-center justify-center text-center px-4 md:px-6 py-24 bg-cover bg-center bg-no-repeat overflow-hidden"
        style={{ backgroundImage: 'url("/hero-bg.png")' }}
      >
        {/* Dark tinted overlay to make text pop */}
        <div className="absolute inset-0 bg-slate-950/70 dark:bg-black/80 z-0"></div>

        <motion.div
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4 max-w-3xl relative z-10"
        >
          <h1 className="text-4xl md:text-6xl font-heading font-extrabold tracking-tight text-white drop-shadow-xl">
            Your Next Great Read Awaits.
          </h1>
          <p className="text-lg md:text-xl text-slate-200 drop-shadow-md font-medium">
            Discover, read, and organize your favorite books in a beautiful, distraction-free environment.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-8">
            <Link href="/discover">
              <Button size="lg" className="w-full sm:w-auto gap-2 group shadow-lg">
                Start Reading
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-black/40 text-white border-white/30 hover:bg-white/20 hover:text-white backdrop-blur-md">
                Sign In
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl font-heading font-bold">Why Lunebook?</h2>
            <p className="text-muted-foreground">Everything you need for the perfect reading experience.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<BookOpen className="w-8 h-8 text-secondary" />}
              title="Vast Library"
              description="Access thousands of public domain books and upload your own EPUBs."
            />
            <FeatureCard 
              icon={<Star className="w-8 h-8 text-accent" />}
              title="Personalized"
              description="Track your reading progress, bookmark pages, and get recommendations."
            />
            <FeatureCard 
              icon={<div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>}
              title="Beautiful UI"
              description="Enjoy reading with dark mode, customizable fonts, and a sleek modern design."
            />
          </div>
        </div>
      </section>

      <footer className="py-8 bg-muted/20 border-t mt-auto">
        <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">© 2026 Lunebook. All rights reserved.</p>
          <div className="flex gap-4">
            <Dialog>
              <DialogTrigger
                render={
                  <button className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline" />
                }
              >
                Terms of Service
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Terms of Service</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-sm text-muted-foreground mt-4">
                  <p>Welcome to Lunebook. By using our platform, you agree to these terms.</p>
                  <h4 className="font-medium text-foreground">1. User Content</h4>
                  <p>You may upload EPUB and PDF files for personal use. You are responsible for ensuring you have the right to upload and read such content. We do not claim ownership of your uploaded files.</p>
                  <h4 className="font-medium text-foreground">2. Acceptable Use</h4>
                  <p>You agree not to misuse the platform, attempt to access administrative features without authorization, or disrupt the service for other users.</p>
                  <h4 className="font-medium text-foreground">3. Termination</h4>
                  <p>We reserve the right to suspend or terminate access to accounts that violate these terms.</p>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog>
              <DialogTrigger
                render={
                  <button className="text-sm text-muted-foreground hover:text-foreground transition-colors underline-offset-4 hover:underline" />
                }
              >
                Privacy Policy
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Privacy Policy</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-sm text-muted-foreground mt-4">
                  <p>Your privacy is important to us. This policy outlines how we handle your data.</p>
                  <h4 className="font-medium text-foreground">1. Data Collection</h4>
                  <p>We collect basic account information (email, name) and reading preferences (favorites) to provide you with a personalized experience.</p>
                  <h4 className="font-medium text-foreground">2. Data Storage</h4>
                  <p>Your data is securely stored using Firebase. Uploaded books are stored in Firebase Storage and are only accessible according to the application&apos;s security rules.</p>
                  <h4 className="font-medium text-foreground">3. Third Parties</h4>
                  <p>We do not sell your personal data. We may use third-party services like Google Books API for fetching book metadata.</p>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-6 rounded-2xl bg-card border shadow-sm flex flex-col items-center text-center space-y-4"
    >
      <div className="p-3 bg-muted rounded-xl">
        {icon}
      </div>
      <h3 className="text-xl font-bold font-heading">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </motion.div>
  );
}

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Instagram, Twitter, Facebook } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="bg-background border-t border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <h3 className="font-inter font-bold text-xl text-foreground">
              ArtisanConnect
            </h3>
            <p className="font-roboto text-sm text-muted-foreground max-w-xs">
              Connecting skilled artisans in Nigeria with customers through trusted profiles and WhatsApp integration.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-inter font-semibold text-foreground">Quick Links</h4>
            <nav className="flex flex-col space-y-2">
              <button
                onClick={() => navigate('/')}
                className="font-roboto text-sm text-muted-foreground hover:text-primary text-left transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => navigate('/directory')}
                className="font-roboto text-sm text-muted-foreground hover:text-primary text-left transition-colors"
              >
                Find Artisans
              </button>
              <button className="font-roboto text-sm text-muted-foreground hover:text-primary text-left transition-colors">
                About Us
              </button>
              <button className="font-roboto text-sm text-muted-foreground hover:text-primary text-left transition-colors">
                Contact
              </button>
              <button className="font-roboto text-sm text-muted-foreground hover:text-primary text-left transition-colors">
                FAQ
              </button>
            </nav>
          </div>

          {/* Social Media */}
          <div className="space-y-4">
            <h4 className="font-inter font-semibold text-foreground">Follow Us</h4>
            <div className="flex space-x-4">
              <button className="p-2 rounded-md bg-muted hover:bg-muted/80 transition-colors">
                <Instagram className="w-5 h-5 text-muted-foreground hover:text-primary" />
              </button>
              <button className="p-2 rounded-md bg-muted hover:bg-muted/80 transition-colors">
                <Twitter className="w-5 h-5 text-muted-foreground hover:text-primary" />
              </button>
              <button className="p-2 rounded-md bg-muted hover:bg-muted/80 transition-colors">
                <Facebook className="w-5 h-5 text-muted-foreground hover:text-primary" />
              </button>
            </div>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="font-inter font-semibold text-foreground">Stay Updated</h4>
            <p className="font-roboto text-sm text-muted-foreground">
              Get the latest updates and opportunities.
            </p>
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="font-roboto"
              />
              <Button size="sm" className="w-full font-roboto">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t border-border text-center">
          <p className="font-roboto text-sm text-muted-foreground">
            © 2024 ArtisanConnect. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
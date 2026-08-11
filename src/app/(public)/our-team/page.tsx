import { FadeIn, StaggerContainer } from '@/components/Animations';
import { TeamCard } from '@/components/TeamCard';
import Link from 'next/link';

const teamMembers = [
  {
    name: "Arif Rahman",
    title: "Head Barber",
    image: "/OurTeam/Stylish Men Black T Shirt Outfit _ Smart Casual Look for Men.jpeg",
    imagePosition: "object-[50%_20%]",
    specialties: ["Skin Fade", "Classic Cut", "Hot Towel Shave"],
    experience: "8 yrs",
    ig: "@arif.cuts"
  },
  {
    name: "Dina Kusuma",
    title: "Master Stylist",
    image: "/OurTeam/𝙈𝙞𝙙𝙣𝙞𝙜𝙝𝙩 𝘼𝙪𝙧𝙖 🖤🥀.jpeg",
    imagePosition: "object-[50%_20%]",
    specialties: ["Balayage", "Women's Cuts", "Color Correction"],
    experience: "6 yrs",
    ig: "@dinacolors"
  },
  {
    name: "Bimo Satria",
    title: "Senior Stylist",
    image: "/OurTeam/Attitude huh___.jpeg",
    specialties: ["Modern Cuts", "Blowouts", "Texture"],
    experience: "5 yrs",
    ig: "@bimo.styles"
  },
  {
    name: "Hana Pratiwi",
    title: "Treatment Expert",
    image: "/OurTeam/KOREANS BOY CUT.jpeg",
    specialties: ["Keratin", "Scalp Health", "Hair Spa"],
    experience: "4 yrs",
    ig: "@hana.treats"
  },
  {
    name: "Reza Fauzan",
    title: "Barber",
    image: "/OurTeam/Low Taper Fade with Textured Curls for Black Men.jpeg",
    specialties: ["Classic Shave", "Beard Sculpting", "Fade"],
    experience: "3 yrs",
    ig: "@reza.barber"
  },
  {
    name: "Maya Wijaya",
    title: "Color Specialist",
    image: "/OurTeam/maya.png",
    specialties: ["Vivid Colors", "Color Correction", "Highlights"],
    experience: "7 yrs",
    ig: "@maya.colors"
  },
  {
    name: "Sarah Amalia",
    title: "Bridal Hair Expert",
    image: "/OurTeam/sarah.png",
    specialties: ["Bridal Styling", "Updos", "Glamour Waves"],
    experience: "9 yrs",
    ig: "@sarah.bridal"
  },
  {
    name: "Bella Saputra",
    title: "Extension Specialist",
    image: "/OurTeam/bella.png",
    specialties: ["Tape-ins", "Keratin Bonds", "Volume Enhancement"],
    experience: "5 yrs",
    ig: "@bella.extensions"
  }
];

export default function OurTeamPage() {
  return (
    <div className="pt-32 md:pt-40 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Our Experts</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Meet the artisans behind the craft. Our team of highly trained professionals is dedicated to delivering the perfect look for you.
        </p>
      </FadeIn>

      <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        {teamMembers.map((member, idx) => (
          <FadeIn key={idx} className="h-full">
            <TeamCard 
              name={member.name}
              title={member.title}
              image={member.image}
              specialties={member.specialties}
              imagePosition={(member as any).imagePosition}
            />
            <div className="flex justify-between items-center px-2 mt-4 text-sm font-mono text-muted">
              <span>Exp: {member.experience}</span>
              <a href="#" className="hover:text-gold transition-colors">{member.ig}</a>
            </div>
          </FadeIn>
        ))}
      </StaggerContainer>

      <FadeIn className="mt-20 text-center">
        <Link href="/book" className="px-10 py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors text-lg tracking-wide inline-block rounded-md">
          Book Your Appointment
        </Link>
      </FadeIn>
    </div>
  );
}

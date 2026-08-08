import { FadeIn, StaggerContainer } from '@/components/Animations';
import { TeamCard } from '@/components/TeamCard';

const teamMembers = [
  {
    name: "Arif Rahman",
    title: "Head Barber",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Arif&style=circle",
    specialties: ["Fade", "Skin Fade", "Classic Cut"],
    experience: "8 yrs",
    ig: "@arif.cuts"
  },
  {
    name: "Dina Kusuma",
    title: "Color Specialist",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dina&style=circle",
    specialties: ["Balayage", "Highlights", "Color Correction"],
    experience: "6 yrs",
    ig: "@dinacolors"
  },
  {
    name: "Bimo Satria",
    title: "Senior Stylist",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bimo&style=circle",
    specialties: ["Modern Cuts", "Texture", "Scissor Work"],
    experience: "5 yrs",
    ig: "@bimo.styles"
  },
  {
    name: "Hana Pratiwi",
    title: "Treatment Expert",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Hana&style=circle",
    specialties: ["Scalp Health", "Deep Conditioning"],
    experience: "4 yrs",
    ig: "@hana.treats"
  },
  {
    name: "Reza Fauzan",
    title: "Barber",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Reza&style=circle",
    specialties: ["Classic Shave", "Hot Towel", "Beard Trim"],
    experience: "3 yrs",
    ig: "@reza.barber"
  }
];

export default function OurTeamPage() {
  return (
    <div className="pt-24 pb-32 px-6 max-w-6xl mx-auto min-h-screen">
      <FadeIn className="text-center mb-20">
        <h1 className="text-5xl font-display text-gold mb-6">Our Experts</h1>
        <p className="text-muted text-lg max-w-2xl mx-auto">
          Meet the artisans behind the craft. Our team of highly trained professionals is dedicated to delivering the perfect look for you.
        </p>
      </FadeIn>

      <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {teamMembers.map((member, idx) => (
          <FadeIn key={idx} className="h-full">
            <TeamCard 
              name={member.name}
              title={member.title}
              image={member.image}
              specialties={member.specialties}
            />
            <div className="flex justify-between items-center px-2 mt-4 text-sm font-mono text-muted">
              <span>Exp: {member.experience}</span>
              <a href="#" className="hover:text-gold transition-colors">{member.ig}</a>
            </div>
          </FadeIn>
        ))}
      </StaggerContainer>
    </div>
  );
}

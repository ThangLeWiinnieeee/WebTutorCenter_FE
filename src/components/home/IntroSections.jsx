import { BadgeDollarSign, Camera, MessageCircle, ShieldCheck, Star, Users } from "lucide-react";
import { HOW_IT_WORKS, INTRO_SECTIONS } from "@/features/tutors/constants/introSections";

const ICON_MAP = {
  shield: ShieldCheck,
  users: Users,
  price: BadgeDollarSign,
  camera: Camera,
  star: Star,
  chat: MessageCircle,
};

// Các khối giới thiệu dịch vụ trên trang chủ.
export default function IntroSections() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 md:py-16">
      <h2 className="text-center text-3xl md:text-4xl font-bold text-gray-900" data-aos="fade-up">
        Tìm gia sư trong 4 bước
      </h2>
      <ol className="mt-10 mb-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS.map((step, index) => (
          <li key={step.title} data-aos="fade-up" data-aos-delay={`${index * 100}`}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg font-bold text-gray-900">{step.title}</h3>
            <p className="mt-1 leading-relaxed text-gray-600">{step.description}</p>
          </li>
        ))}
      </ol>

      <div className="text-center mb-12" data-aos="fade-up">
        <span className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
          Giá trị cốt lõi
        </span>
        <h2 className="mt-2 text-3xl md:text-4xl font-bold text-gray-900">Tại sao chọn WebTutorCenter</h2>
        <div className="mx-auto mt-4 h-1 w-20 rounded-full bg-linear-to-r from-emerald-400 to-blue-500" />
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {INTRO_SECTIONS.map((section, index) => {
          const IconComponent = ICON_MAP[section.icon] || Star;
          return (
            <div
              key={section.id}
              data-aos="fade-up"
              data-aos-delay={`${(index % 3) * 100}`}
              className="group relative overflow-hidden rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-emerald-200"
            >
              {/* Accent gradient on hover */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-1 scale-x-0 bg-linear-to-r from-emerald-400 to-blue-500 transition-transform duration-300 group-hover:scale-x-100" />

              {/* Icon */}
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-100 to-emerald-50 text-emerald-600 transition-transform duration-300 group-hover:scale-110">
                <IconComponent className="h-8 w-8" />
              </div>

              {/* Title */}
              <h3 className="mb-3 text-xl font-bold text-gray-900">{section.title}</h3>

              {/* Description */}
              <p className="leading-relaxed text-gray-600">{section.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

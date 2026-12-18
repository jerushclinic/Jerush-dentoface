import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import HomePage from '../pages/HomePage.jsx';
import { LEGACY_WP_REDIRECTS } from '../config/legacyRedirects.js';

const NotFoundPage = lazy(() => import('../pages/NotFoundPage.jsx'));

const AboutPage = lazy(() => import('../pages/AboutPage.jsx'));
const MilestonesLegacyPage = lazy(() => import('../pages/MilestonesLegacyPage.jsx'));
const ClinicalExcellencePage = lazy(() => import('../pages/ClinicalExcellencePage.jsx'));
const EthicalHealthcarePage = lazy(() => import('../pages/EthicalHealthcarePage.jsx'));
const DoctorsPage = lazy(() => import('../pages/DoctorsPage.jsx'));
const TreatmentsPage = lazy(() => import('../pages/TreatmentsPage.jsx'));
const OralPathologyPage = lazy(() => import('../pages/OralPathologyPage.jsx'));
const GfcHairPage = lazy(() => import('../pages/GfcHairPage.jsx'));
const HairTransplantPage = lazy(() => import('../pages/HairTransplantPage.jsx'));
const MedicalTourismPage = lazy(() => import('../pages/MedicalTourismPage.jsx'));
const EventsPage = lazy(() => import('../pages/EventsPage.jsx'));
const BlogsPage = lazy(() => import('../pages/BlogsPage.jsx'));
const BlogDetailsPage = lazy(() => import('../pages/BlogDetailsPage.jsx'));
const ReviewsPage = lazy(() => import('../pages/ReviewsPage.jsx'));
const VideoTestimonialsPage = lazy(() => import('../pages/VideoTestimonialsPage.jsx'));
const CareersPage = lazy(() => import('../pages/CareersPage.jsx'));
const ContactPage = lazy(() => import('../pages/ContactPage.jsx'));
const DrBladbinPage = lazy(() => import('../pages/leadership/DrBladbinPage.jsx'));
const DrBinilaPage = lazy(() => import('../pages/leadership/DrBinilaPage.jsx'));
const DrPrabinPage = lazy(() => import('../pages/leadership/DrPrabinPage.jsx'));
const MrRajeshKumarPage = lazy(() => import('../pages/leadership/MrRajeshKumarPage.jsx'));
const TreatmentDetailPage = lazy(() => import('../pages/TreatmentDetailPage.jsx'));
const DentalImplantsPage = lazy(() => import('../pages/DentalImplantsPage.jsx'));
const RootCanalTreatmentPage = lazy(() => import('../pages/RootCanalTreatmentPage.jsx'));
const TeamPage = lazy(() => import('../pages/TeamPage.jsx'));

const CrownsBridgesPage = lazy(() => import('../pages/CrownsBridgesPage.jsx'));
const SmileStoriesPage = lazy(() => import('../pages/SmileStoriesPage.jsx'));
const SmileTransformationsPage = lazy(() => import('../pages/SmileTransformationsPage.jsx'));
const CosmeticResurfacingPage = lazy(() => import('../pages/CosmeticResurfacingPage.jsx'));
const HairRegrowthResultsPage = lazy(() => import('../pages/HairRegrowthResultsPage.jsx'));
const BodyContouringCasesPage = lazy(() => import('../pages/BodyContouringCasesPage.jsx'));
const DentalCampsPage = lazy(() => import('../pages/DentalCampsPage.jsx'));
const JerushalignePage = lazy(() => import('../pages/JerushalignePage.jsx'));
const MetalBracesPage = lazy(() => import('../pages/MetalBracesPage.jsx'));
const AdminStaffProfiles = lazy(() => import('../admin/pages/AdminStaffProfiles.jsx'));
const EditorialStandardsPage = lazy(() => import('../pages/EditorialStandardsPage.jsx'));
const TermsConditionsPage = lazy(() => import('../pages/TermsConditionsPage.jsx'));
const PrivacyPolicyPage = lazy(() => import('../pages/PrivacyPolicyPage.jsx'));
const TechnologiesPage = lazy(() => import('../pages/TechnologiesPage.jsx'));
const RemovablePartialDenturesPage = lazy(() => import('../pages/RemovablePartialDenturesPage.jsx'));
const PediatricDentalCarePage = lazy(() => import('../pages/PediatricDentalCarePage.jsx'));
const PedoExtractionsPage = lazy(() => import('../pages/PedoExtractionsPage.jsx'));
const PitFissureSealantsPage = lazy(() => import('../pages/PitFissureSealantsPage.jsx'));
const ToothJewelleryPage = lazy(() => import('../pages/ToothJewelleryPage.jsx'));
const CeramicBracesPage = lazy(() => import('../pages/CeramicBracesPage.jsx'));
const LingualBracesPage = lazy(() => import('../pages/LingualBracesPage.jsx'));
const SelfLigatingBracesPage = lazy(() => import('../pages/SelfLigatingBracesPage.jsx'));
const SmileDesigningPage = lazy(() => import('../pages/SmileDesigningPage.jsx'));
const VeneersLaminatesPage = lazy(() => import('../pages/VeneersLaminatesPage.jsx'));
const MetalPostCorePage = lazy(() => import('../pages/MetalPostCorePage.jsx'));
const HabitBreakingAppliancesPage = lazy(() => import('../pages/HabitBreakingAppliancesPage.jsx'));
const GeriatricDentalCarePage = lazy(() => import('../pages/GeriatricDentalCarePage.jsx'));
const DenturesPage = lazy(() => import('../pages/DenturesPage.jsx'));
const FixedPartialDenturesPage = lazy(() => import('../pages/FixedPartialDenturesPage.jsx'));
const OralCancerScreeningPage = lazy(() => import('../pages/OralCancerScreeningPage.jsx'));
const ScalingCurettagePage = lazy(() => import('../pages/ScalingCurettagePage.jsx'));
const FlapSurgeryPage = lazy(() => import('../pages/FlapSurgeryPage.jsx'));
const FibrePostCorePage = lazy(() => import('../pages/FibrePostCorePage.jsx'));
const BoneGraftingPage = lazy(() => import('../pages/BoneGraftingPage.jsx'));
const CrownLengtheningPage = lazy(() => import('../pages/CrownLengtheningPage.jsx'));
const CystTumourSurgeryPage = lazy(() => import('../pages/CystTumourSurgeryPage.jsx'));
const WisdomToothRemovalPage = lazy(() => import('../pages/WisdomToothRemovalPage.jsx'));
const CleftLipPalateSurgeryPage = lazy(() => import('../pages/CleftLipPalateSurgeryPage.jsx'));
const TmjDiagnosisTreatmentPage = lazy(() => import('../pages/TmjDiagnosisTreatmentPage.jsx'));
const TmjAppliancesPage = lazy(() => import('../pages/TmjAppliancesPage.jsx'));
const SoftSplintsPage = lazy(() => import('../pages/SoftSplintsPage.jsx'));
const HardSplintsPage = lazy(() => import('../pages/HardSplintsPage.jsx'));
const NightGuardsPage = lazy(() => import('../pages/NightGuardsPage.jsx'));
const BotoxTmjDisordersPage = lazy(() => import('../pages/BotoxTmjDisordersPage.jsx'));
const OralDiseaseManagementPage = lazy(() => import('../pages/OralDiseaseManagementPage.jsx'));
const PrecancerousOralLesionsPage = lazy(() => import('../pages/PrecancerousOralLesionsPage.jsx'));
const SurgicalExtrusionPage = lazy(() => import('../pages/SurgicalExtrusionPage.jsx'));
const ApexificationPage = lazy(() => import('../pages/ApexificationPage.jsx'));
const MultipleVisitRootCanalPage = lazy(() => import('../pages/MultipleVisitRootCanalPage.jsx'));
const DentalHealthCampsPage = lazy(() => import('../pages/DentalHealthCampsPage.jsx'));
const OralHealthCarePage = lazy(() => import('../pages/OralHealthCarePage.jsx'));
const CephaloFrontalViewPage = lazy(() => import('../pages/CephaloFrontalViewPage.jsx'));
const AcneTreatmentPage = lazy(() => import('../pages/AcneTreatmentPage.jsx'));
const MelasmaTreatmentPage = lazy(() => import('../pages/MelasmaTreatmentPage.jsx'));
const UnevenSkinTonePage = lazy(() => import('../pages/UnevenSkinTonePage.jsx'));
const FrecklesRemovalPage = lazy(() => import('../pages/FrecklesRemovalPage.jsx'));
const CryolipolysisFatReductionPage = lazy(() => import('../pages/CryolipolysisFatReductionPage.jsx'));
const EmsculptBodyContouringPage = lazy(() => import('../pages/EmsculptBodyContouringPage.jsx'));
const BotoxTreatmentPage = lazy(() => import('../pages/BotoxTreatmentPage.jsx'));
const DermalFillersPage = lazy(() => import('../pages/DermalFillersPage.jsx'));
const HifuSkinTighteningPage = lazy(() => import('../pages/HifuSkinTighteningPage.jsx'));
const WrinkleCorrectionPage = lazy(() => import('../pages/WrinkleCorrectionPage.jsx'));
const CarbonPeelLaserPage = lazy(() => import('../pages/CarbonPeelLaserPage.jsx'));
const ChemicalPeelPage = lazy(() => import('../pages/ChemicalPeelPage.jsx'));
const Co2FractionalLaserPage = lazy(() => import('../pages/Co2FractionalLaserPage.jsx'));
const HydraFacialPage = lazy(() => import('../pages/HydraFacialPage.jsx'));
const MoleRemovalPage = lazy(() => import('../pages/MoleRemovalPage.jsx'));
const SkinTagRemovalPage = lazy(() => import('../pages/SkinTagRemovalPage.jsx'));
const WartRemovalPage = lazy(() => import('../pages/WartRemovalPage.jsx'));
const XanthelasmaRemovalPage = lazy(() => import('../pages/XanthelasmaRemovalPage.jsx'));
const FacialSurgeryPage = lazy(() => import('../pages/FacialSurgeryPage.jsx'));
const RhinoplastyPage = lazy(() => import('../pages/RhinoplastyPage.jsx'));
const LipCorrectionSurgeryPage = lazy(() => import('../pages/LipCorrectionSurgeryPage.jsx'));
const ScarRevisionSurgeryPage = lazy(() => import('../pages/ScarRevisionSurgeryPage.jsx'));
const PsoriasisTreatmentPage = lazy(() => import('../pages/PsoriasisTreatmentPage.jsx'));
const VitiligoTreatmentPage = lazy(() => import('../pages/VitiligoTreatmentPage.jsx'));
const ExcimerLaserTherapyPage = lazy(() => import('../pages/ExcimerLaserTherapyPage.jsx'));

const PageRouteFallback = () => (
  <div className="min-h-[85vh] w-full flex items-center justify-center bg-white">
    <div className="w-8 h-8 rounded-full border-2 border-brandSky/25 border-t-brandBlue animate-spin" />
  </div>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageRouteFallback />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/about/milestones-legacy" element={<MilestonesLegacyPage />} />
        <Route path="/about/milestones-legacy/" element={<MilestonesLegacyPage />} />
        <Route path="/about/clinical-excellence" element={<ClinicalExcellencePage />} />
        <Route path="/about/ethical-healthcare" element={<EthicalHealthcarePage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/find-doctors" element={<DoctorsPage />} />
        <Route path="/find-doctor" element={<Navigate to="/find-doctors" replace />} />
        <Route path="/find-a-doctor" element={<Navigate to="/find-doctors" replace />} />
        <Route path="/meet-our-doctors" element={<Navigate to="/find-doctors" replace />} />
        <Route path="/technologies" element={<TechnologiesPage />} />
        <Route path="/advanced-technologies" element={<Navigate to="/technologies" replace />} />
        <Route path="/about/technologies" element={<Navigate to="/technologies" replace />} />
        <Route path="/treatments" element={<TreatmentsPage />} />
        <Route path="/medical-services" element={<TreatmentsPage />} />
        <Route path="/medical-services/" element={<TreatmentsPage />} />
        <Route path="/medical-services/:id" element={<TreatmentDetailPage />} />

        {/* ─── DENTAL CARE ROOT & SUBCATEGORY FILTER REDIRECTS ─── */}
        <Route path="/dental-care" element={<Navigate to="/treatments?category=dental" replace />} />
        <Route path="/dental-care/" element={<Navigate to="/treatments?category=dental" replace />} />
        <Route path="/dental-care/kids-dentistry" element={<Navigate to="/treatments?category=dental&sub=Kids%20Dentistry%20%2F%20Pedodontics" replace />} />
        <Route path="/dental-care/kids-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Kids%20Dentistry%20%2F%20Pedodontics" replace />} />
        <Route path="/dental-care/geriatric-dentistry" element={<Navigate to="/treatments?category=dental&sub=Geriatric%20Dentistry" replace />} />
        <Route path="/dental-care/geriatric-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Geriatric%20Dentistry" replace />} />
        <Route path="/dental-care/prosthodontic-care" element={<Navigate to="/treatments?category=dental&sub=Prosthodontic%20Care%20%2F%20Tooth%20Replacement" replace />} />
        <Route path="/dental-care/prosthodontic-care/" element={<Navigate to="/treatments?category=dental&sub=Prosthodontic%20Care%20%2F%20Tooth%20Replacement" replace />} />
        <Route path="/dental-care/orthodontic-care" element={<Navigate to="/treatments?category=dental&sub=Orthodontic%20Care" replace />} />
        <Route path="/dental-care/orthodontic-care/" element={<Navigate to="/treatments?category=dental&sub=Orthodontic%20Care" replace />} />
        <Route path="/dental-care/cosmetic-dentistry" element={<Navigate to="/treatments?category=dental&sub=Cosmetic%20Dentistry" replace />} />
        <Route path="/dental-care/cosmetic-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Cosmetic%20Dentistry" replace />} />
        <Route path="/dental-care/endodontic-care" element={<Navigate to="/treatments?category=dental&sub=Endodontic%20Care" replace />} />
        <Route path="/dental-care/endodontic-care/" element={<Navigate to="/treatments?category=dental&sub=Endodontic%20Care" replace />} />
        <Route path="/dental-care/implantology" element={<Navigate to="/treatments?category=dental&sub=Implantology" replace />} />
        <Route path="/dental-care/implantology/" element={<Navigate to="/treatments?category=dental&sub=Implantology" replace />} />
        <Route path="/dental-care/oral-pathology" element={<Navigate to="/treatments?category=dental&sub=Oral%20Pathology" replace />} />
        <Route path="/dental-care/oral-pathology/" element={<Navigate to="/treatments?category=dental&sub=Oral%20Pathology" replace />} />
        <Route path="/dental-care/periodontal-gum-care" element={<Navigate to="/treatments?category=dental&sub=Periodontal%20%2F%20Gum%20Care" replace />} />
        <Route path="/dental-care/periodontal-gum-care/" element={<Navigate to="/treatments?category=dental&sub=Periodontal%20%2F%20Gum%20Care" replace />} />
        <Route path="/dental-care/oral-maxillofacial" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
        <Route path="/dental-care/oral-maxillofacial/" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
        <Route path="/dental-care/oral-maxillofacial-care" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
        <Route path="/dental-care/oral-maxillofacial-care/" element={<Navigate to="/treatments?category=dental&sub=Oral%20%26%20Maxillofacial%20Care" replace />} />
        <Route path="/dental-care/oral-medicine" element={<Navigate to="/treatments?category=dental&sub=Oral%20Medicine" replace />} />
        <Route path="/dental-care/oral-medicine/" element={<Navigate to="/treatments?category=dental&sub=Oral%20Medicine" replace />} />
        <Route path="/dental-care/radiology" element={<Navigate to="/treatments?category=dental&sub=Radiology" replace />} />
        <Route path="/dental-care/radiology/" element={<Navigate to="/treatments?category=dental&sub=Radiology" replace />} />
        <Route path="/dental-care/tmj-care" element={<Navigate to="/treatments?category=dental&sub=Temporomandibular%20Joint%20(TMJ)%20Care" replace />} />
        <Route path="/dental-care/tmj-care/" element={<Navigate to="/treatments?category=dental&sub=Temporomandibular%20Joint%20(TMJ)%20Care" replace />} />
        <Route path="/dental-care/community-dentistry" element={<Navigate to="/treatments?category=dental&sub=Community%20Dentistry" replace />} />
        <Route path="/dental-care/community-dentistry/" element={<Navigate to="/treatments?category=dental&sub=Community%20Dentistry" replace />} />

        {/* ─── DENTAL CARE HIERARCHICAL ROUTES ─── */}
        {/* Kids Dentistry / Pediatric Dental Care */}
        <Route path="/dental-care/kids-dentistry/pediatric-dental-care" element={<PediatricDentalCarePage />} />
        <Route path="/dental-care/kids-dentistry/pediatric-dental-care/" element={<PediatricDentalCarePage />} />
        <Route path="/dental-care/pedodontics/pediatric-dental-care" element={<PediatricDentalCarePage />} />
        <Route path="/dental-care/pedodontics/pediatric-dental-care/" element={<PediatricDentalCarePage />} />
        <Route path="/dental-care/pediatric-dental-care" element={<PediatricDentalCarePage />} />
        <Route path="/dental-care/pediatric-dental-care/" element={<PediatricDentalCarePage />} />
        <Route path="/treatments/pediatric-dental-care" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
        <Route path="/treatments/pediatric-dentistry" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
        <Route path="/treatments/kids-dentistry" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
        <Route path="/dental-treatments/pediatric-dental-care" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
        <Route path="/pediatric-dental-care" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />
        <Route path="/pediatric-dentistry" element={<Navigate to="/dental-care/kids-dentistry/pediatric-dental-care" replace />} />

        {/* Pedo Extractions */}
        <Route path="/dental-care/kids-dentistry/pedo-extractions" element={<PedoExtractionsPage />} />
        <Route path="/dental-care/kids-dentistry/pedo-extractions/" element={<PedoExtractionsPage />} />
        <Route path="/treatments/pedo-extractions" element={<Navigate to="/dental-care/kids-dentistry/pedo-extractions" replace />} />
        <Route path="/treatments/pedo-extractions/" element={<Navigate to="/dental-care/kids-dentistry/pedo-extractions" replace />} />
        <Route path="/dental-care/pedodontics/pedo-extractions" element={<PedoExtractionsPage />} />
        <Route path="/dental-care/pedodontics/pedo-extractions/" element={<PedoExtractionsPage />} />
        <Route path="/dental-care/pedo-extractions" element={<PedoExtractionsPage />} />
        <Route path="/dental-care/pedo-extractions/" element={<PedoExtractionsPage />} />
        <Route path="/pedo-extractions" element={<Navigate to="/dental-care/kids-dentistry/pedo-extractions" replace />} />

        {/* Pit & Fissure Sealants */}
        <Route path="/dental-care/kids-dentistry/pit-fissure-sealants" element={<PitFissureSealantsPage />} />
        <Route path="/dental-care/kids-dentistry/pit-fissure-sealants/" element={<PitFissureSealantsPage />} />
        <Route path="/treatments/pit-fissure-sealants" element={<Navigate to="/dental-care/kids-dentistry/pit-fissure-sealants" replace />} />
        <Route path="/treatments/pit-fissure-sealants/" element={<Navigate to="/dental-care/kids-dentistry/pit-fissure-sealants" replace />} />
        <Route path="/dental-care/pedodontics/pit-fissure-sealants" element={<PitFissureSealantsPage />} />
        <Route path="/dental-care/pedodontics/pit-fissure-sealants/" element={<PitFissureSealantsPage />} />
        <Route path="/dental-care/pit-fissure-sealants" element={<PitFissureSealantsPage />} />
        <Route path="/dental-care/pit-fissure-sealants/" element={<PitFissureSealantsPage />} />
        <Route path="/pit-fissure-sealants" element={<Navigate to="/dental-care/kids-dentistry/pit-fissure-sealants" replace />} />

        {/* Habit Breaking Appliances */}
        <Route path="/dental-care/kids-dentistry/habit-breaking-appliances" element={<HabitBreakingAppliancesPage />} />
        <Route path="/dental-care/kids-dentistry/habit-breaking-appliances/" element={<HabitBreakingAppliancesPage />} />
        <Route path="/treatments/habit-breaking-appliances" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />
        <Route path="/treatments/habit-breaking-appliances/" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />
        <Route path="/habit-breaking-appliances" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />
        <Route path="/dental-care/pedodontics/habit-breaking-appliances" element={<Navigate to="/dental-care/kids-dentistry/habit-breaking-appliances" replace />} />

        {/* Dental Implants */}
        <Route path="/dental-care/prosthodontic-care/dental-implants" element={<DentalImplantsPage />} />
        <Route path="/dental-care/prosthodontic-care/dental-implants/" element={<DentalImplantsPage />} />
        <Route path="/dental-care/implantology/dental-implants" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
        <Route path="/dental-care/implantology/dental-implants/" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
        <Route path="/dental-implants" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
        <Route path="/dental-treatments/dental-implants-in-chennai" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
        <Route path="/treatments/dental-implants" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />

        {/* Crowns & Bridges */}
        <Route path="/dental-care/prosthodontic-care/dental-crowns-bridges" element={<CrownsBridgesPage />} />
        <Route path="/dental-care/prosthodontic-care/dental-crowns-bridges/" element={<CrownsBridgesPage />} />
        <Route path="/dental-care/prosthodontic-care/crowns-bridges" element={<CrownsBridgesPage />} />
        <Route path="/treatments/dental-crowns-bridges" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
        <Route path="/treatments/jacket-crowns" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
        {/* Fixed Partial Dentures / Crowns & Bridges */}
        <Route path="/dental-care/prosthodontic-care/fixed-partial-dentures" element={<FixedPartialDenturesPage />} />
        <Route path="/dental-care/prosthodontic-care/fixed-partial-dentures/" element={<FixedPartialDenturesPage />} />
        <Route path="/treatments/fixed-partial-denture" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/treatments/fixed-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/treatments/fixed-partial-dentures-crowns-bridges" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/fixed-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/dental-crowns-bridges" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
        <Route path="/best-crowns-and-bridges-treatment" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
        <Route path="/dental-treatments/best-crowns-and-bridges-treatment" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />

        {/* Removable Partial Dentures */}
        <Route path="/dental-care/prosthodontic-care/removable-partial-dentures" element={<RemovablePartialDenturesPage />} />
        <Route path="/dental-care/prosthodontic-care/removable-partial-dentures/" element={<RemovablePartialDenturesPage />} />
        <Route path="/treatments/removable-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
        <Route path="/treatments/dentures" element={<Navigate to="/dental-care/geriatric-dentistry/dentures" replace />} />
        <Route path="/dental-treatments/removable-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
        <Route path="/dental-treatments/removable-partial-dentures/" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
        <Route path="/removable-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/removable-partial-dentures" replace />} />
        <Route path="/complete-dentures" element={<Navigate to="/treatments/complete-dentures" replace />} />
        <Route path="/flexible-dentures" element={<Navigate to="/treatments/flexible-dentures" replace />} />
        <Route path="/dental-care/prosthodontic-care/complete-dentures" element={<Navigate to="/treatments/complete-dentures" replace />} />
        <Route path="/dental-care/prosthodontic-care/flexible-dentures" element={<Navigate to="/treatments/flexible-dentures" replace />} />

        {/* Single-Visit Root Canal Treatment */}
        <Route path="/dental-care/endodontic-care/single-visit-root-canal-treatment" element={<RootCanalTreatmentPage />} />
        <Route path="/dental-care/endodontic-care/single-visit-root-canal-treatment/" element={<RootCanalTreatmentPage />} />
        <Route path="/dental-care/endodontic-care/root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/dental-care/endodontic-care/root-canal-treatment/" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/dental-care/endodontic-care/root-canal-treatment-in-tamilnadu" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/dental-treatments/root-canal-treatment-in-tamilnadu" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/dental-treatments/single-visit-root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/treatments/single-visit-root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/treatments/single-visit-root-canal" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/treatments/root-canal" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/treatments/root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/root-canal-treatment-in-tamilnadu" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />

        {/* Endodontic Care Specialized Routes */}
        <Route path="/dental-care/endodontic-care/surgical-extrusion" element={<SurgicalExtrusionPage />} />
        <Route path="/dental-care/endodontic-care/surgical-extrusion/" element={<SurgicalExtrusionPage />} />
        <Route path="/treatments/surgical-extrusion" element={<SurgicalExtrusionPage />} />
        <Route path="/treatments/surgical-extrusion/" element={<SurgicalExtrusionPage />} />

        <Route path="/dental-care/endodontic-care/apexification" element={<ApexificationPage />} />
        <Route path="/dental-care/endodontic-care/apexification/" element={<ApexificationPage />} />
        <Route path="/treatments/apexification" element={<ApexificationPage />} />
        <Route path="/treatments/apexification/" element={<ApexificationPage />} />

        <Route path="/dental-care/endodontic-care/multiple-visit-root-canal-treatment" element={<MultipleVisitRootCanalPage />} />
        <Route path="/dental-care/endodontic-care/multiple-visit-root-canal-treatment/" element={<MultipleVisitRootCanalPage />} />
        <Route path="/treatments/multiple-visit-root-canal-treatment" element={<MultipleVisitRootCanalPage />} />
        <Route path="/treatments/multiple-visit-root-canal-treatment/" element={<MultipleVisitRootCanalPage />} />
        <Route path="/treatments/multiple-visit-root-canal" element={<Navigate to="/treatments/multiple-visit-root-canal-treatment" replace />} />

        {/* Metal Braces */}
        <Route path="/dental-care/orthodontic-care/metal-braces" element={<MetalBracesPage />} />
        <Route path="/dental-care/orthodontic-care/metal-braces/" element={<MetalBracesPage />} />
        <Route path="/treatments/metal-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
        <Route path="/dental-treatments/best-metal-orthodontic-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
        <Route path="/dental-treatments/best-metal-orthodontic-braces/" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
        <Route path="/dental-treatments/metal-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />
        <Route path="/metal-braces" element={<Navigate to="/dental-care/orthodontic-care/metal-braces" replace />} />

        {/* Jerushaligne Clear Aligners */}
        <Route path="/dental-care/orthodontic-care/clear-aligners-jerushaligne" element={<JerushalignePage />} />
        <Route path="/dental-care/orthodontic-care/clear-aligners-jerushaligne/" element={<JerushalignePage />} />
        <Route path="/dental-care/orthodontic-care/top-quality-invisible-clear-aligners-jerushaligne" element={<JerushalignePage />} />
        <Route path="/treatments/clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/dental-treatments/top-quality-invisible-clear-aligners-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/dental-treatments/top-quality-invisible-clear-aligners-jerushaligne/" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/treatments/top-quality-invisible-clear-aligners-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/top-quality-invisible-clear-aligners-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/top-quality-invisible-clear-aligners-jerushaligne/" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/jerushaligne-clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/treatments/invisalign-clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/invisalign-clear-aligners" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />

        {/* Ceramic Braces */}
        <Route path="/dental-care/orthodontic-care/ceramic-braces" element={<CeramicBracesPage />} />
        <Route path="/dental-care/orthodontic-care/ceramic-braces/" element={<CeramicBracesPage />} />
        <Route path="/treatments/ceramic-braces" element={<CeramicBracesPage />} />
        <Route path="/treatments/ceramic-braces/" element={<CeramicBracesPage />} />
        <Route path="/dental-care/ceramic-braces" element={<CeramicBracesPage />} />
        <Route path="/dental-care/ceramic-braces/" element={<CeramicBracesPage />} />
        <Route path="/dental-treatments/ceramic-braces" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />
        <Route path="/dental-treatments/ceramic-braces-in-tamilnadu" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />
        <Route path="/dental-treatments/ceramic-braces-in-tamilnadu/" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />
        <Route path="/ceramic-braces" element={<Navigate to="/dental-care/orthodontic-care/ceramic-braces" replace />} />

        {/* Lingual Braces */}
        <Route path="/dental-care/orthodontic-care/lingual-braces" element={<LingualBracesPage />} />
        <Route path="/dental-care/orthodontic-care/lingual-braces/" element={<LingualBracesPage />} />
        <Route path="/orthodontic-care/lingual-braces" element={<LingualBracesPage />} />
        <Route path="/orthodontic-care/lingual-braces/" element={<LingualBracesPage />} />
        <Route path="/treatments/lingual-braces" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />
        <Route path="/treatments/lingual-braces/" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />
        <Route path="/dental-care/lingual-braces" element={<LingualBracesPage />} />
        <Route path="/dental-care/lingual-braces/" element={<LingualBracesPage />} />
        <Route path="/dental-treatments/lingual-braces" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />
        <Route path="/lingual-braces" element={<Navigate to="/dental-care/orthodontic-care/lingual-braces" replace />} />

        {/* Self-Ligating Braces */}
        <Route path="/dental-care/orthodontic-care/self-ligating-braces" element={<SelfLigatingBracesPage />} />
        <Route path="/dental-care/orthodontic-care/self-ligating-braces/" element={<SelfLigatingBracesPage />} />
        <Route path="/orthodontic-care/self-ligating-braces" element={<SelfLigatingBracesPage />} />
        <Route path="/orthodontic-care/self-ligating-braces/" element={<SelfLigatingBracesPage />} />
        <Route path="/treatments/self-ligating-braces" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />
        <Route path="/treatments/self-ligating-braces/" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />
        <Route path="/dental-care/self-ligating-braces" element={<SelfLigatingBracesPage />} />
        <Route path="/dental-care/self-ligating-braces/" element={<SelfLigatingBracesPage />} />
        <Route path="/dental-treatments/self-ligating-braces" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />
        <Route path="/self-ligating-braces" element={<Navigate to="/dental-care/orthodontic-care/self-ligating-braces" replace />} />

        {/* Oral Pathology Screening */}
        <Route path="/dental-care/oral-pathology/oral-pathology-screening" element={<OralPathologyPage />} />
        <Route path="/dental-care/oral-pathology/oral-pathology-screening/" element={<OralPathologyPage />} />
        <Route path="/dental-treatments/oral-pathology-screening" element={<Navigate to="/dental-care/oral-pathology/oral-pathology-screening" replace />} />

        {/* Tooth Jewellery (Cosmetic Dentistry) */}
        <Route path="/dental-care/cosmetic-dentistry/tooth-jewellery" element={<ToothJewelleryPage />} />
        <Route path="/dental-care/cosmetic-dentistry/tooth-jewellery/" element={<ToothJewelleryPage />} />
        <Route path="/treatments/tooth-jewellery" element={<ToothJewelleryPage />} />
        <Route path="/treatments/tooth-jewellery/" element={<ToothJewelleryPage />} />
        <Route path="/dental-care/tooth-jewellery" element={<ToothJewelleryPage />} />
        <Route path="/dental-care/tooth-jewellery/" element={<ToothJewelleryPage />} />
        <Route path="/dental-treatments/tooth-jewellery" element={<Navigate to="/dental-care/cosmetic-dentistry/tooth-jewellery" replace />} />
        <Route path="/tooth-jewellery" element={<Navigate to="/dental-care/cosmetic-dentistry/tooth-jewellery" replace />} />

        {/* Smile Designing (Cosmetic Dentistry) */}
        <Route path="/dental-care/cosmetic-dentistry/smile-designing" element={<SmileDesigningPage />} />
        <Route path="/dental-care/cosmetic-dentistry/smile-designing/" element={<SmileDesigningPage />} />
        <Route path="/treatments/smile-designing" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
        <Route path="/treatments/smile-designing/" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
        <Route path="/dental-care/smile-designing" element={<SmileDesigningPage />} />
        <Route path="/dental-care/smile-designing/" element={<SmileDesigningPage />} />
        <Route path="/cosmetic-dentistry/smile-designing" element={<SmileDesigningPage />} />
        <Route path="/cosmetic-dentistry/smile-designing/" element={<SmileDesigningPage />} />
        <Route path="/dental-treatments/smile-designing" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
        <Route path="/smile-designing" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
        <Route path="/smile-design" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />

        {/* Veneers & Laminates (Cosmetic Dentistry) */}
        <Route path="/dental-care/cosmetic-dentistry/veneers-and-laminates" element={<VeneersLaminatesPage />} />
        <Route path="/dental-care/cosmetic-dentistry/veneers-and-laminates/" element={<VeneersLaminatesPage />} />
        <Route path="/dental-care/cosmetic-dentistry/veneers-laminates" element={<VeneersLaminatesPage />} />
        <Route path="/dental-care/cosmetic-dentistry/veneers-laminates/" element={<VeneersLaminatesPage />} />
        <Route path="/treatments/veneers-and-laminates" element={<VeneersLaminatesPage />} />
        <Route path="/treatments/veneers-and-laminates/" element={<VeneersLaminatesPage />} />
        <Route path="/treatments/veneers-laminates" element={<VeneersLaminatesPage />} />
        <Route path="/treatments/veneers-laminates/" element={<VeneersLaminatesPage />} />
        <Route path="/treatments/dental-veneers" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
        <Route path="/treatments/dental-veneers/" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
        <Route path="/dental-care/dental-veneers" element={<VeneersLaminatesPage />} />
        <Route path="/dental-care/veneers-laminates" element={<VeneersLaminatesPage />} />
        <Route path="/dental-treatments/veneers-and-laminates" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
        <Route path="/dental-treatments/dental-veneers" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
        <Route path="/veneers-and-laminates" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
        <Route path="/veneers-laminates" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />
        <Route path="/dental-veneers" element={<Navigate to="/dental-care/cosmetic-dentistry/veneers-and-laminates" replace />} />

        {/* Post & Core: Metal Post (Prosthodontics & Endodontic Care) */}
        <Route path="/dental-care/prosthodontic-care/metal-post-core" element={<MetalPostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/metal-post-core/" element={<MetalPostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/post-core-metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/dental-care/prosthodontic-care/post-core-metal-post/" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/dental-care/endodontic-care/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/dental-care/endodontic-care/post-and-core/" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/dental-care/post-core-metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/dental-care/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/treatments/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/treatments/post-and-core/" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/treatments/post-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/treatments/metal-post-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/treatments/metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/dental-treatments/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/post-and-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/metal-post-core" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />
        <Route path="/post-core-metal-post" element={<Navigate to="/dental-care/prosthodontic-care/metal-post-core" replace />} />

        {/* Post & Core: Fibre Post (Prosthodontics) */}
        <Route path="/dental-care/prosthodontic-care/fibre-post-core" element={<FibrePostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/fibre-post-core/" element={<FibrePostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/post-core-fibre-post" element={<FibrePostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/post-core-fibre-post/" element={<FibrePostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/fiber-post-core" element={<FibrePostCorePage />} />
        <Route path="/dental-care/prosthodontic-care/fiber-post-core/" element={<FibrePostCorePage />} />
        <Route path="/dental-care/fibre-post-core" element={<FibrePostCorePage />} />
        <Route path="/dental-care/fibre-post" element={<FibrePostCorePage />} />
        <Route path="/treatments/fibre-post" element={<FibrePostCorePage />} />
        <Route path="/treatments/fibre-post/" element={<FibrePostCorePage />} />
        <Route path="/treatments/fibre-post-core" element={<FibrePostCorePage />} />
        <Route path="/treatments/fibre-post-core/" element={<FibrePostCorePage />} />
        <Route path="/treatments/fiber-post" element={<FibrePostCorePage />} />
        <Route path="/treatments/fiber-post-core" element={<FibrePostCorePage />} />
        <Route path="/fibre-post-core" element={<Navigate to="/dental-care/prosthodontic-care/fibre-post-core" replace />} />
        <Route path="/fiber-post-core" element={<Navigate to="/dental-care/prosthodontic-care/fibre-post-core" replace />} />
        <Route path="/fibre-post" element={<Navigate to="/dental-care/prosthodontic-care/fibre-post-core" replace />} />

        {/* Geriatric Dental Care */}
        <Route path="/dental-care/geriatric-dentistry/geriatric-dental-care" element={<GeriatricDentalCarePage />} />
        <Route path="/dental-care/geriatric-dentistry/geriatric-dental-care/" element={<GeriatricDentalCarePage />} />
        <Route path="/treatments/geriatric-dental-care" element={<Navigate to="/dental-care/geriatric-dentistry/geriatric-dental-care" replace />} />
        <Route path="/geriatric-dentistry/geriatric-dental-care" element={<Navigate to="/dental-care/geriatric-dentistry/geriatric-dental-care" replace />} />

        {/* Geriatric Dentistry - Dentures */}
        <Route path="/dental-care/geriatric-dentistry/dentures" element={<DenturesPage />} />
        <Route path="/dental-care/geriatric-dentistry/dentures/" element={<DenturesPage />} />
        <Route path="/geriatric-dentistry/dentures" element={<Navigate to="/dental-care/geriatric-dentistry/dentures" replace />} />

        {/* Community Dentistry - Oral Cancer Screening */}
        <Route path="/dental-care/community-dentistry/oral-cancer-screening" element={<OralCancerScreeningPage />} />
        <Route path="/dental-care/community-dentistry/oral-cancer-screening/" element={<OralCancerScreeningPage />} />
        <Route path="/dental-care/oral-cancer-screening" element={<OralCancerScreeningPage />} />
        <Route path="/dental-care/oral-cancer-screening/" element={<OralCancerScreeningPage />} />
        <Route path="/treatments/oral-cancer-screening" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />
        <Route path="/treatments/oral-cancer-screening/" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />
        <Route path="/community-dentistry/oral-cancer-screening" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />
        <Route path="/oral-cancer-screening" element={<Navigate to="/dental-care/community-dentistry/oral-cancer-screening" replace />} />

        {/* Periodontal / Gum Care - Scaling & Curettage */}
        <Route path="/dental-care/periodontal-gum-care/scaling-and-curettage" element={<ScalingCurettagePage />} />
        <Route path="/dental-care/periodontal-gum-care/scaling-and-curettage/" element={<ScalingCurettagePage />} />
        <Route path="/dental-care/periodontal-gum-care/scaling-curettage" element={<ScalingCurettagePage />} />
        <Route path="/dental-care/periodontal-gum-care/scaling-curettage/" element={<ScalingCurettagePage />} />
        <Route path="/dental-care/scaling-and-curettage" element={<ScalingCurettagePage />} />
        <Route path="/dental-care/scaling-curettage" element={<ScalingCurettagePage />} />
        <Route path="/treatments/scaling-and-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
        <Route path="/treatments/scaling-and-curettage/" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
        <Route path="/treatments/scaling-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
        <Route path="/treatments/scaling-curettage/" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
        <Route path="/periodontal-gum-care/scaling-and-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
        <Route path="/scaling-and-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />
        <Route path="/scaling-curettage" element={<Navigate to="/dental-care/periodontal-gum-care/scaling-and-curettage" replace />} />

        {/* Periodontal / Gum Care - Flap Surgery */}
        <Route path="/dental-care/periodontal-gum-care/flap-surgery" element={<FlapSurgeryPage />} />
        <Route path="/dental-care/periodontal-gum-care/flap-surgery/" element={<FlapSurgeryPage />} />
        <Route path="/dental-care/periodontal-gum-care/periodontal-flap-surgery" element={<FlapSurgeryPage />} />
        <Route path="/dental-care/flap-surgery" element={<FlapSurgeryPage />} />
        <Route path="/dental-care/gum-surgery" element={<FlapSurgeryPage />} />
        <Route path="/treatments/flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/treatments/flap-surgery/" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/treatments/gum-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/treatments/gum-surgery/" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/treatments/periodontal-flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/periodontal-gum-care/flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/flap-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />
        <Route path="/gum-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/flap-surgery" replace />} />

        {/* Periodontal / Gum Care - Bone & Tissue Grafting */}
        <Route path="/dental-care/periodontal-gum-care/bone-tissue-grafting" element={<BoneGraftingPage />} />
        <Route path="/dental-care/periodontal-gum-care/bone-tissue-grafting/" element={<BoneGraftingPage />} />
        <Route path="/dental-care/periodontal-gum-care/bone-grafting" element={<BoneGraftingPage />} />
        <Route path="/dental-care/periodontal-gum-care/bone-grafting/" element={<BoneGraftingPage />} />
        <Route path="/dental-care/periodontal-gum-care/gum-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
        <Route path="/treatments/bone-tissue-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
        <Route path="/treatments/bone-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
        <Route path="/treatments/gum-grafting" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />
        <Route path="/treatments/gum-graft-surgery" element={<Navigate to="/dental-care/periodontal-gum-care/bone-tissue-grafting" replace />} />

        {/* Periodontal / Gum Care - Crown Lengthening */}
        <Route path="/dental-care/periodontal-gum-care/crown-lengthening" element={<CrownLengtheningPage />} />
        <Route path="/dental-care/periodontal-gum-care/crown-lengthening/" element={<CrownLengtheningPage />} />
        <Route path="/treatments/crown-lengthening" element={<Navigate to="/dental-care/periodontal-gum-care/crown-lengthening" replace />} />
        <Route path="/treatments/crown-lengthening/" element={<Navigate to="/dental-care/periodontal-gum-care/crown-lengthening" replace />} />

        {/* Oral & Maxillofacial Care */}
        <Route path="/dental-care/oral-maxillofacial/wisdom-tooth-removal" element={<Navigate to="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" replace />} />
        <Route path="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" element={<WisdomToothRemovalPage />} />
        <Route path="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal/" element={<WisdomToothRemovalPage />} />
        <Route path="/treatments/wisdom-tooth-removal" element={<Navigate to="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" replace />} />
        <Route path="/treatments/wisdom-tooth" element={<Navigate to="/dental-care/oral-maxillofacial-care/wisdom-tooth-removal" replace />} />

        <Route path="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" element={<TreatmentDetailPage />} />
        <Route path="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery/" element={<TreatmentDetailPage />} />
        <Route path="/dental-care/oral-maxillofacial-care/jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />
        <Route path="/dental-care/oral-maxillofacial/jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />
        <Route path="/treatments/corrective-jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />
        <Route path="/treatments/jaw-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/corrective-jaw-surgery" replace />} />

        <Route path="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" element={<CleftLipPalateSurgeryPage />} />
        <Route path="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery/" element={<CleftLipPalateSurgeryPage />} />
        <Route path="/dental-care/oral-maxillofacial-care/cleft-lip-palate" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
        <Route path="/dental-care/oral-maxillofacial/cleft-lip-palate" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
        <Route path="/treatments/cleft-lip-palate-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
        <Route path="/treatments/cleft-lip-palate" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />

        <Route path="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" element={<CystTumourSurgeryPage />} />
        <Route path="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery/" element={<CystTumourSurgeryPage />} />
        <Route path="/dental-care/oral-maxillofacial/cyst-tumour-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
        <Route path="/dental-care/oral-maxillofacial-care/cyst-tumor-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
        <Route path="/treatments/cyst-tumour-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
        <Route path="/treatments/cyst-tumor-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />
        <Route path="/oral-maxillofacial-care/cyst-tumour-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cyst-tumour-surgery" replace />} />

        {/* Oral Medicine */}
        <Route path="/dental-care/oral-medicine/oral-disease-management" element={<OralDiseaseManagementPage />} />
        <Route path="/dental-care/oral-medicine/oral-disease-management/" element={<OralDiseaseManagementPage />} />
        <Route path="/treatments/oral-disease-management" element={<Navigate to="/dental-care/oral-medicine/oral-disease-management" replace />} />
        <Route path="/oral-medicine/oral-disease-management" element={<Navigate to="/dental-care/oral-medicine/oral-disease-management" replace />} />

        {/* Precancerous Lesions */}
        <Route path="/dental-care/oral-medicine/precancerous-lesion-management" element={<PrecancerousOralLesionsPage />} />
        <Route path="/dental-care/oral-medicine/precancerous-lesion-management/" element={<PrecancerousOralLesionsPage />} />
        <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions" element={<PrecancerousOralLesionsPage />} />
        <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions/" element={<PrecancerousOralLesionsPage />} />
        <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions" element={<PrecancerousOralLesionsPage />} />
        <Route path="/dental-care/oral-medicine/management-of-precancerous-oral-lesions-conditions/" element={<PrecancerousOralLesionsPage />} />
        <Route path="/treatments/precancerous-lesion-management" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
        <Route path="/treatments/management-of-precancerous-oral-lesions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
        <Route path="/treatments/management-of-precancerous-oral-lesions-conditions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
        <Route path="/treatments/management-of-precancerous-cervical-lesions-conditions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />
        <Route path="/dental-care/oral-medicine/management-of-precancerous-cervical-lesions-conditions" element={<Navigate to="/dental-care/oral-medicine/precancerous-lesion-management" replace />} />

        {/* Dental Radiology */}
        <Route path="/dental-care/radiology/cbct-3d" element={<TreatmentDetailPage />} />
        <Route path="/dental-care/radiology/cbct-3d/" element={<TreatmentDetailPage />} />
        <Route path="/treatments/cbct-3d" element={<Navigate to="/dental-care/radiology/cbct-3d" replace />} />

        <Route path="/dental-care/radiology/opg" element={<TreatmentDetailPage />} />
        <Route path="/dental-care/radiology/opg/" element={<TreatmentDetailPage />} />
        <Route path="/treatments/opg" element={<Navigate to="/dental-care/radiology/opg" replace />} />

        <Route path="/dental-care/radiology/cephalo-frontal-view" element={<CephaloFrontalViewPage />} />
        <Route path="/dental-care/radiology/cephalo-frontal-view/" element={<CephaloFrontalViewPage />} />
        <Route path="/treatments/cephalo-frontal-view" element={<Navigate to="/dental-care/radiology/cephalo-frontal-view" replace />} />
        <Route path="/dental-care/radiology/towen-s-view" element={<TreatmentDetailPage />} />
        <Route path="/treatments/towen-s-view" element={<Navigate to="/dental-care/radiology/towen-s-view" replace />} />
        <Route path="/dental-care/radiology/water-s-view" element={<TreatmentDetailPage />} />
        <Route path="/treatments/water-s-view" element={<Navigate to="/dental-care/radiology/water-s-view" replace />} />
        <Route path="/dental-care/radiology/submentovertex-view" element={<TreatmentDetailPage />} />
        <Route path="/treatments/submentovertex-view" element={<Navigate to="/dental-care/radiology/submentovertex-view" replace />} />
        <Route path="/dental-care/radiology/tmj-frontal-view" element={<TreatmentDetailPage />} />
        <Route path="/treatments/tmj-frontal-view" element={<Navigate to="/dental-care/radiology/tmj-frontal-view" replace />} />
        <Route path="/dental-care/radiology/tmj-lateral-view" element={<TreatmentDetailPage />} />
        <Route path="/treatments/tmj-lateral-view" element={<Navigate to="/dental-care/radiology/tmj-lateral-view" replace />} />
        <Route path="/dental-care/radiology/maxillary-sinus-view" element={<TreatmentDetailPage />} />
        <Route path="/treatments/maxillary-sinus-view" element={<Navigate to="/dental-care/radiology/maxillary-sinus-view" replace />} />

        {/* TMJ Care */}
        <Route path="/dental-care/tmj-care/tmj-diagnosis-treatment" element={<TmjDiagnosisTreatmentPage />} />
        <Route path="/dental-care/tmj-care/tmj-diagnosis-treatment/" element={<TmjDiagnosisTreatmentPage />} />
        <Route path="/treatments/tmj-diagnosis-treatment" element={<Navigate to="/dental-care/tmj-care/tmj-diagnosis-treatment" replace />} />

        <Route path="/dental-care/tmj-care/tmj-appliances" element={<TmjAppliancesPage />} />
        <Route path="/dental-care/tmj-care/tmj-appliances/" element={<TmjAppliancesPage />} />
        <Route path="/dental-care/tmj-appliances" element={<TmjAppliancesPage />} />
        <Route path="/treatments/tmj-appliances" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />
        <Route path="/treatments/tmj-appliances/" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />
        <Route path="/treatments/tmj-splints" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />
        <Route path="/tmj-appliances" element={<Navigate to="/dental-care/tmj-care/tmj-appliances" replace />} />

        <Route path="/dental-care/tmj-care/soft-splints" element={<SoftSplintsPage />} />
        <Route path="/dental-care/tmj-care/soft-splints/" element={<SoftSplintsPage />} />
        <Route path="/dental-care/soft-splints" element={<SoftSplintsPage />} />
        <Route path="/treatments/soft-splints" element={<Navigate to="/dental-care/tmj-care/soft-splints" replace />} />
        <Route path="/soft-splints" element={<Navigate to="/dental-care/tmj-care/soft-splints" replace />} />

        <Route path="/dental-care/tmj-care/hard-splints" element={<HardSplintsPage />} />
        <Route path="/dental-care/tmj-care/hard-splints/" element={<HardSplintsPage />} />
        <Route path="/dental-care/hard-splints" element={<HardSplintsPage />} />
        <Route path="/treatments/hard-splints" element={<Navigate to="/dental-care/tmj-care/hard-splints" replace />} />
        <Route path="/hard-splints" element={<Navigate to="/dental-care/tmj-care/hard-splints" replace />} />

        <Route path="/dental-care/tmj-care/night-guards" element={<NightGuardsPage />} />
        <Route path="/dental-care/tmj-care/night-guards/" element={<NightGuardsPage />} />
        <Route path="/treatments/night-guards" element={<Navigate to="/dental-care/tmj-care/night-guards" replace />} />

        <Route path="/dental-care/tmj-care/botox-treatment" element={<BotoxTmjDisordersPage />} />
        <Route path="/dental-care/tmj-care/botox-treatment/" element={<BotoxTmjDisordersPage />} />
        <Route path="/treatments/botox-treatment" element={<Navigate to="/dental-care/tmj-care/botox-treatment" replace />} />

        {/* Community Dentistry */}
        <Route path="/dental-care/community-dentistry/dental-health-camps" element={<DentalHealthCampsPage />} />
        <Route path="/dental-care/community-dentistry/dental-health-camps/" element={<DentalHealthCampsPage />} />
        <Route path="/treatments/dental-health-camps" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />
        <Route path="/treatments/dental-health-camps/" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />
        <Route path="/community-dentistry/dental-health-camps" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />
        <Route path="/dental-health-camps" element={<Navigate to="/dental-care/community-dentistry/dental-health-camps" replace />} />

        <Route path="/dental-care/community-dentistry/oral-health-care" element={<OralHealthCarePage />} />
        <Route path="/dental-care/community-dentistry/oral-health-care/" element={<OralHealthCarePage />} />
        <Route path="/treatments/oral-health-care" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />
        <Route path="/treatments/oral-health-care/" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />
        <Route path="/community-dentistry/oral-health-care" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />
        <Route path="/oral-health-care" element={<Navigate to="/dental-care/community-dentistry/oral-health-care" replace />} />

        {/* ─── SKIN CARE HIERARCHICAL ROUTES ─── */}
        <Route path="/skin-care/acne-and-pigmentation/acne-treatment" element={<AcneTreatmentPage />} />
        <Route path="/skin-care/acne-and-pigmentation/acne-treatment/" element={<AcneTreatmentPage />} />
        <Route path="/skin-care/acne-pigmentation-pimple-care/acne-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/acne-treatment" replace />} />
        <Route path="/treatments/acne-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/acne-treatment" replace />} />
        <Route path="/treatments/acne-treatment/" element={<Navigate to="/skin-care/acne-and-pigmentation/acne-treatment" replace />} />
        <Route path="/acne-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/acne-treatment" replace />} />

        <Route path="/skin-care/acne-and-pigmentation/melasma-treatment" element={<MelasmaTreatmentPage />} />
        <Route path="/skin-care/acne-and-pigmentation/melasma-treatment/" element={<MelasmaTreatmentPage />} />
        <Route path="/skin-care/acne-pigmentation-pimple-care/melasma-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/melasma-treatment" replace />} />
        <Route path="/skin-care/acne-pigmentation-pimple-care/pigmentation-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/melasma-treatment" replace />} />
        <Route path="/treatments/melasma-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/melasma-treatment" replace />} />
        <Route path="/treatments/melasma-treatment/" element={<Navigate to="/skin-care/acne-and-pigmentation/melasma-treatment" replace />} />
        <Route path="/treatments/pigmentation-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/melasma-treatment" replace />} />
        <Route path="/melasma-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/melasma-treatment" replace />} />

        <Route path="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" element={<UnevenSkinTonePage />} />
        <Route path="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment/" element={<UnevenSkinTonePage />} />
        <Route path="/skin-care/acne-pigmentation-pimple-care/uneven-skin-tone" element={<Navigate to="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" replace />} />
        <Route path="/treatments/uneven-skin-tone" element={<Navigate to="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" replace />} />
        <Route path="/treatments/uneven-skin-tone/" element={<Navigate to="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" replace />} />
        <Route path="/treatments/uneven-skin-tone-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" replace />} />
        <Route path="/uneven-skin-tone" element={<Navigate to="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" replace />} />
        <Route path="/uneven-skin-tone-treatment" element={<Navigate to="/skin-care/acne-and-pigmentation/uneven-skin-tone-treatment" replace />} />

        <Route path="/skin-care/acne-and-pigmentation/freckles-removal" element={<FrecklesRemovalPage />} />
        <Route path="/skin-care/acne-and-pigmentation/freckles-removal/" element={<FrecklesRemovalPage />} />
        <Route path="/skin-care/acne-pigmentation-pimple-care/freckles-removal" element={<Navigate to="/skin-care/acne-and-pigmentation/freckles-removal" replace />} />
        <Route path="/treatments/freckles-removal" element={<Navigate to="/skin-care/acne-and-pigmentation/freckles-removal" replace />} />
        <Route path="/treatments/freckles-removal/" element={<Navigate to="/skin-care/acne-and-pigmentation/freckles-removal" replace />} />
        <Route path="/freckles-removal" element={<Navigate to="/skin-care/acne-and-pigmentation/freckles-removal" replace />} />

        {/* Skin Care — Anti-Ageing & Aesthetics */}
        <Route path="/skin-care/anti-ageing-and-aesthetics" element={<Navigate to="/treatments?category=cosmetic&sub=Anti-Ageing%20%26%20Aesthetics" replace />} />
        <Route path="/skin-care/anti-ageing-and-aesthetics/" element={<Navigate to="/treatments?category=cosmetic&sub=Anti-Ageing%20%26%20Aesthetics" replace />} />

        <Route path="/skin-care/anti-ageing-and-aesthetics/botox-treatment" element={<BotoxTreatmentPage />} />
        <Route path="/skin-care/anti-ageing-and-aesthetics/botox-treatment/" element={<BotoxTreatmentPage />} />
        <Route path="/skin-care/anti-ageing-aesthetics/botox" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/botox-treatment" replace />} />
        <Route path="/treatments/botox" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/botox-treatment" replace />} />
        <Route path="/treatments/botox/" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/botox-treatment" replace />} />
        <Route path="/treatments/botox-fillers" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/botox-treatment" replace />} />
        <Route path="/botox" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/botox-treatment" replace />} />

        <Route path="/skin-care/anti-ageing-and-aesthetics/dermal-fillers" element={<DermalFillersPage />} />
        <Route path="/skin-care/anti-ageing-and-aesthetics/dermal-fillers/" element={<DermalFillersPage />} />
        <Route path="/skin-care/anti-ageing-aesthetics/dermal-fillers" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/dermal-fillers" replace />} />
        <Route path="/treatments/dermal-fillers" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/dermal-fillers" replace />} />
        <Route path="/treatments/dermal-fillers/" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/dermal-fillers" replace />} />
        <Route path="/treatments/botox-fillers-1" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/dermal-fillers" replace />} />
        <Route path="/dermal-fillers" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/dermal-fillers" replace />} />

        <Route path="/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening" element={<HifuSkinTighteningPage />} />
        <Route path="/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening/" element={<HifuSkinTighteningPage />} />
        <Route path="/skin-care/anti-ageing-aesthetics/hifu-skin-tightening" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening" replace />} />
        <Route path="/treatments/hifu-skin-tightening" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening" replace />} />
        <Route path="/treatments/hifu-skin-tightening/" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening" replace />} />
        <Route path="/hifu-skin-tightening" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/hifu-skin-tightening" replace />} />

        <Route path="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction" element={<WrinkleCorrectionPage />} />
        <Route path="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction/" element={<WrinkleCorrectionPage />} />
        <Route path="/skin-care/anti-ageing-aesthetics/wrinkle-correction" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction" replace />} />
        <Route path="/treatments/wrinkle-correction" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction" replace />} />
        <Route path="/treatments/wrinkle-correction/" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction" replace />} />
        <Route path="/treatments/wrinkle-treatment" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction" replace />} />
        <Route path="/wrinkle-correction" element={<Navigate to="/skin-care/anti-ageing-and-aesthetics/wrinkle-correction" replace />} />

        {/* Skin Care — Skin Glow & Rejuvenation */}
        <Route path="/skin-care/skin-glow-and-rejuvenation" element={<Navigate to="/treatments?category=cosmetic&sub=Skin%20Glow%20%26%20Rejuvenation" replace />} />
        <Route path="/skin-care/skin-glow-and-rejuvenation/" element={<Navigate to="/treatments?category=cosmetic&sub=Skin%20Glow%20%26%20Rejuvenation" replace />} />

        <Route path="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" element={<CarbonPeelLaserPage />} />
        <Route path="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser/" element={<CarbonPeelLaserPage />} />
        <Route path="/skin-care/skin-glow-rejuvenation/carbon-peel-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />
        <Route path="/treatments/carbon-peel-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />
        <Route path="/treatments/carbon-peel-laser/" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />
        <Route path="/treatments/carbon-peel-laser-treatment" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />
        <Route path="/carbon-peel-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />

        <Route path="/skin-care/skin-glow-and-rejuvenation/chemical-peel" element={<ChemicalPeelPage />} />
        <Route path="/skin-care/skin-glow-and-rejuvenation/chemical-peel/" element={<ChemicalPeelPage />} />
        <Route path="/skin-care/skin-glow-rejuvenation/chemical-peel" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/chemical-peel" replace />} />
        <Route path="/treatments/chemical-peel" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/chemical-peel" replace />} />
        <Route path="/treatments/chemical-peel/" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/chemical-peel" replace />} />
        <Route path="/treatments/chemical-peels" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/chemical-peel" replace />} />
        <Route path="/chemical-peel" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/chemical-peel" replace />} />

        <Route path="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" element={<Co2FractionalLaserPage />} />
        <Route path="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy/" element={<Co2FractionalLaserPage />} />
        <Route path="/skin-care/skin-glow-rejuvenation/co2-fractional-laser-therapy" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/treatments/co2-fractional-laser-therapy" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/treatments/fractional-co2-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/skin-care/laser-treatments/fractional-co2-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/skin-care/laser-treatments/fractional-co2-laser/" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/skin-care/acne-scar-revision/fractional-co2-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/cosmetic-care/laser-treatments/fractional-co2-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/cosmetic-dermatology-laser-treatments/fractional-co2-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/fractional-co2-laser" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />
        <Route path="/co2-fractional-laser-therapy" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/co2-fractional-laser-therapy" replace />} />

        <Route path="/skin-care/skin-glow-and-rejuvenation/hydrafacial" element={<HydraFacialPage />} />
        <Route path="/skin-care/skin-glow-and-rejuvenation/hydrafacial/" element={<HydraFacialPage />} />
        <Route path="/skin-care/skin-glow-rejuvenation/hydrafacial" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/hydrafacial" replace />} />
        <Route path="/treatments/hydrafacial" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/hydrafacial" replace />} />
        <Route path="/treatments/hydrafacial/" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/hydrafacial" replace />} />
        <Route path="/hydrafacial" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/hydrafacial" replace />} />

        {/* Skin Care — Mole & Skin Growth Removal */}
        <Route path="/skin-care/mole-and-skin-growth-removal" element={<Navigate to="/treatments?category=cosmetic&sub=Mole%20%26%20Skin%20Growth%20Removal" replace />} />
        <Route path="/skin-care/mole-and-skin-growth-removal/" element={<Navigate to="/treatments?category=cosmetic&sub=Mole%20%26%20Skin%20Growth%20Removal" replace />} />

        <Route path="/skin-care/mole-and-skin-growth-removal/mole-removal" element={<MoleRemovalPage />} />
        <Route path="/skin-care/mole-and-skin-growth-removal/mole-removal/" element={<MoleRemovalPage />} />
        <Route path="/skin-care/mole-skin-growth-removal/mole-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/mole-removal" replace />} />
        <Route path="/treatments/mole-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/mole-removal" replace />} />
        <Route path="/treatments/mole-removal/" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/mole-removal" replace />} />
        <Route path="/mole-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/mole-removal" replace />} />

        <Route path="/skin-care/mole-and-skin-growth-removal/skin-tag-removal" element={<SkinTagRemovalPage />} />
        <Route path="/skin-care/mole-and-skin-growth-removal/skin-tag-removal/" element={<SkinTagRemovalPage />} />
        <Route path="/skin-care/mole-skin-growth-removal/skin-tag-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/skin-tag-removal" replace />} />
        <Route path="/treatments/skin-tag-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/skin-tag-removal" replace />} />
        <Route path="/treatments/skin-tag-removal/" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/skin-tag-removal" replace />} />
        <Route path="/treatments/mole-removal-1" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/skin-tag-removal" replace />} />
        <Route path="/skin-tag-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/skin-tag-removal" replace />} />

        <Route path="/skin-care/mole-and-skin-growth-removal/wart-removal" element={<WartRemovalPage />} />
        <Route path="/skin-care/mole-and-skin-growth-removal/wart-removal/" element={<WartRemovalPage />} />
        <Route path="/skin-care/mole-skin-growth-removal/wart-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/wart-removal" replace />} />
        <Route path="/treatments/wart-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/wart-removal" replace />} />
        <Route path="/treatments/wart-removal/" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/wart-removal" replace />} />
        <Route path="/wart-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/wart-removal" replace />} />

        <Route path="/skin-care/mole-and-skin-growth-removal/xanthelasma-removal" element={<XanthelasmaRemovalPage />} />
        <Route path="/skin-care/mole-and-skin-growth-removal/xanthelasma-removal/" element={<XanthelasmaRemovalPage />} />
        <Route path="/skin-care/mole-skin-growth-removal/xanthelasma-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/xanthelasma-removal" replace />} />
        <Route path="/treatments/xanthelasma-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/xanthelasma-removal" replace />} />
        <Route path="/treatments/xanthelasma-removal/" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/xanthelasma-removal" replace />} />
        <Route path="/xanthelasma-removal" element={<Navigate to="/skin-care/mole-and-skin-growth-removal/xanthelasma-removal" replace />} />

        {/* Skin Care — Cosmetic Surgery */}
        <Route path="/skin-care/cosmetic-surgery" element={<Navigate to="/treatments?category=cosmetic&sub=Cosmetic%20Surgery" replace />} />
        <Route path="/skin-care/cosmetic-surgery/" element={<Navigate to="/treatments?category=cosmetic&sub=Cosmetic%20Surgery" replace />} />
        <Route path="/cosmetic-care/cosmetic-surgery" element={<Navigate to="/treatments?category=cosmetic&sub=Cosmetic%20Surgery" replace />} />
        <Route path="/cosmetic-care/cosmetic-surgery/" element={<Navigate to="/treatments?category=cosmetic&sub=Cosmetic%20Surgery" replace />} />

        <Route path="/skin-care/cosmetic-surgery/facial-surgery" element={<FacialSurgeryPage />} />
        <Route path="/skin-care/cosmetic-surgery/facial-surgery/" element={<FacialSurgeryPage />} />
        <Route path="/cosmetic-care/cosmetic-surgery/facial-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/cosmetic-care/cosmetic-surgery/facial-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/treatments/facial-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/treatments/facial-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/treatments/facial-surgery-treatment" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/facial-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />

        <Route path="/skin-care/cosmetic-surgery/rhinoplasty" element={<RhinoplastyPage />} />
        <Route path="/skin-care/cosmetic-surgery/rhinoplasty/" element={<RhinoplastyPage />} />
        <Route path="/cosmetic-care/cosmetic-surgery/rhinoplasty" element={<Navigate to="/skin-care/cosmetic-surgery/rhinoplasty" replace />} />
        <Route path="/cosmetic-care/cosmetic-surgery/rhinoplasty/" element={<Navigate to="/skin-care/cosmetic-surgery/rhinoplasty" replace />} />
        <Route path="/treatments/rhinoplasty" element={<Navigate to="/skin-care/cosmetic-surgery/rhinoplasty" replace />} />
        <Route path="/treatments/rhinoplasty/" element={<Navigate to="/skin-care/cosmetic-surgery/rhinoplasty" replace />} />
        <Route path="/rhinoplasty" element={<Navigate to="/skin-care/cosmetic-surgery/rhinoplasty" replace />} />

        <Route path="/skin-care/cosmetic-surgery/lip-correction-surgery" element={<LipCorrectionSurgeryPage />} />
        <Route path="/skin-care/cosmetic-surgery/lip-correction-surgery/" element={<LipCorrectionSurgeryPage />} />
        <Route path="/cosmetic-care/cosmetic-surgery/lip-correction-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />
        <Route path="/cosmetic-care/cosmetic-surgery/lip-correction-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />
        <Route path="/treatments/lip-correction-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />
        <Route path="/treatments/lip-correction-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />
        <Route path="/lip-correction-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />

        <Route path="/skin-care/cosmetic-surgery/scar-revision-surgery" element={<ScarRevisionSurgeryPage />} />
        <Route path="/skin-care/cosmetic-surgery/scar-revision-surgery/" element={<ScarRevisionSurgeryPage />} />
        <Route path="/cosmetic-care/cosmetic-surgery/scar-revision-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/scar-revision-surgery" replace />} />
        <Route path="/cosmetic-care/cosmetic-surgery/scar-revision-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/scar-revision-surgery" replace />} />
        <Route path="/treatments/scar-revision-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/scar-revision-surgery" replace />} />
        <Route path="/treatments/scar-revision-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/scar-revision-surgery" replace />} />
        <Route path="/treatments/rhinoplasty-1" element={<Navigate to="/skin-care/cosmetic-surgery/scar-revision-surgery" replace />} />
        <Route path="/scar-revision-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/scar-revision-surgery" replace />} />

        {/* Skin Care — Medical Skin Care */}
        <Route path="/skin-care/medical-skin-care" element={<Navigate to="/treatments?category=cosmetic&sub=Medical%20Skin%20Care" replace />} />
        <Route path="/skin-care/medical-skin-care/" element={<Navigate to="/treatments?category=cosmetic&sub=Medical%20Skin%20Care" replace />} />

        <Route path="/skin-care/medical-skin-care/psoriasis-treatment" element={<PsoriasisTreatmentPage />} />
        <Route path="/skin-care/medical-skin-care/psoriasis-treatment/" element={<PsoriasisTreatmentPage />} />
        <Route path="/treatments/psoriasis-treatment" element={<Navigate to="/skin-care/medical-skin-care/psoriasis-treatment" replace />} />
        <Route path="/treatments/psoriasis-treatment/" element={<Navigate to="/skin-care/medical-skin-care/psoriasis-treatment" replace />} />
        <Route path="/psoriasis-treatment" element={<Navigate to="/skin-care/medical-skin-care/psoriasis-treatment" replace />} />

        <Route path="/skin-care/medical-skin-care/vitiligo-treatment" element={<VitiligoTreatmentPage />} />
        <Route path="/skin-care/medical-skin-care/vitiligo-treatment/" element={<VitiligoTreatmentPage />} />
        <Route path="/treatments/vitiligo-treatment" element={<Navigate to="/skin-care/medical-skin-care/vitiligo-treatment" replace />} />
        <Route path="/treatments/vitiligo-treatment/" element={<Navigate to="/skin-care/medical-skin-care/vitiligo-treatment" replace />} />
        <Route path="/vitiligo-treatment" element={<Navigate to="/skin-care/medical-skin-care/vitiligo-treatment" replace />} />

        <Route path="/skin-care/medical-skin-care/excimer-laser-therapy" element={<ExcimerLaserTherapyPage />} />
        <Route path="/skin-care/medical-skin-care/excimer-laser-therapy/" element={<ExcimerLaserTherapyPage />} />
        <Route path="/treatments/excimer-laser-therapy" element={<Navigate to="/skin-care/medical-skin-care/excimer-laser-therapy" replace />} />
        <Route path="/treatments/excimer-laser-therapy/" element={<Navigate to="/skin-care/medical-skin-care/excimer-laser-therapy" replace />} />
        <Route path="/excimer-laser-therapy" element={<Navigate to="/skin-care/medical-skin-care/excimer-laser-therapy" replace />} />

        {/* ─── HAIR CARE HIERARCHICAL ROUTES ─── */}
        <Route path="/hair-care/growth-factor-therapy/gfc-hair" element={<GfcHairPage />} />
        <Route path="/hair-care/growth-factor-therapy/gfc-hair/" element={<GfcHairPage />} />
        <Route path="/hair-care/growth-factor-therapy/gfc-growth-factor-concentrate" element={<GfcHairPage />} />
        <Route path="/hair-restoration-treatments/gfc-growth-factor-concentrate" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />
        <Route path="/gfc-hair" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />

        <Route path="/hair-care/hair-transplant/fue-hair-transplant" element={<HairTransplantPage />} />
        <Route path="/hair-care/hair-transplant/fue-hair-transplant/" element={<HairTransplantPage />} />
        <Route path="/hair-care/hair-transplant/hair-transplant" element={<HairTransplantPage />} />
        <Route path="/hair-restoration-treatments/hair-transplant" element={<Navigate to="/hair-care/hair-transplant/fue-hair-transplant" replace />} />
        <Route path="/hair-transplant" element={<Navigate to="/hair-care/hair-transplant/fue-hair-transplant" replace />} />

        {/* ─── BODY CARE & CONTOURING HIERARCHICAL ROUTES ─── */}
        <Route path="/body-care" element={<Navigate to="/treatments?category=body" replace />} />
        <Route path="/body-care/" element={<Navigate to="/treatments?category=body" replace />} />
        <Route path="/body-care/fat-reduction" element={<Navigate to="/treatments?category=body&sub=Fat%20Reduction" replace />} />
        <Route path="/body-care/fat-reduction/" element={<Navigate to="/treatments?category=body&sub=Fat%20Reduction" replace />} />

        {/* Cryolipolysis Fat Reduction */}
        <Route path="/body-care/fat-reduction/cryolipolysis-fat-reduction" element={<CryolipolysisFatReductionPage />} />
        <Route path="/body-care/fat-reduction/cryolipolysis-fat-reduction/" element={<CryolipolysisFatReductionPage />} />
        <Route path="/treatments/cryolipolysis-fat-reduction" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/treatments/cryolipolysis-fat-reduction/" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/body-contouring/fat-reduction/cryolipolysis-fat-reduction" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/body-contouring/cryo-sculpting/cool-sculpting" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/body-contouring/cryo-sculpting/cool-sculpting/" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/body-contouring/cryo-sculpting/cryo-cool-sculpting" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/body-contouring-wellness/cryo-cool-sculpting" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/cosmetic-dermatology-laser-treatments/cryo-cool-sculpting" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/cryo-sculpting" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />
        <Route path="/cryolipolysis-fat-reduction" element={<Navigate to="/body-care/fat-reduction/cryolipolysis-fat-reduction" replace />} />

        {/* Emsculpt Body Contouring */}
        <Route path="/body-care/fat-reduction/emsculpt-body-contouring" element={<EmsculptBodyContouringPage />} />
        <Route path="/body-care/fat-reduction/emsculpt-body-contouring/" element={<EmsculptBodyContouringPage />} />
        <Route path="/treatments/emsculpt-body-contouring" element={<Navigate to="/body-care/fat-reduction/emsculpt-body-contouring" replace />} />
        <Route path="/treatments/emsculpt-body-contouring/" element={<Navigate to="/body-care/fat-reduction/emsculpt-body-contouring" replace />} />
        <Route path="/treatments/em-sculpting" element={<Navigate to="/body-care/fat-reduction/emsculpt-body-contouring" replace />} />
        <Route path="/body-contouring/fat-reduction/emsculpt-body-contouring" element={<Navigate to="/body-care/fat-reduction/emsculpt-body-contouring" replace />} />
        <Route path="/emsculpt-body-contouring" element={<Navigate to="/body-care/fat-reduction/emsculpt-body-contouring" replace />} />

        {/* Dynamic Departmental Category Routes */}
        <Route path="/dental-care/:subcategory/:id" element={<TreatmentDetailPage />} />
        <Route path="/skin-care/:subcategory/:id" element={<TreatmentDetailPage />} />
        <Route path="/hair-care/:subcategory/:id" element={<TreatmentDetailPage />} />
        <Route path="/body-care/:subcategory/:id" element={<TreatmentDetailPage />} />
        <Route path="/body-contouring/:subcategory/:id" element={<TreatmentDetailPage />} />
        <Route path="/cosmetic-care/:subcategory/:id" element={<TreatmentDetailPage />} />

        {/* Generic Catalog Routes */}
        <Route path="/treatments/deep-teeth-cleaning" element={<Navigate to="/treatments/scaling-curettage" replace />} />
        <Route path="/treatments/multiple-visit-root-canal" element={<Navigate to="/treatments/multiple-visit-root-canal-treatment" replace />} />
        <Route path="/treatments/:id" element={<TreatmentDetailPage />} />
        <Route path="/treatments/:id/" element={<TreatmentDetailPage />} />

        {/* Legacy WordPress Routes -> Canonical React Routes */}
        <Route path="/about-our-hospital" element={<Navigate to="/about" replace />} />
        <Route path="/about-our-hospital/" element={<Navigate to="/about" replace />} />
        <Route path="/about-jerush-dentofacial-cosmetic-centre" element={<Navigate to="/about" replace />} />
        <Route path="/about-jerush-dentofacial-cosmetic-centre/" element={<Navigate to="/about" replace />} />
        <Route path="/meet-our-directors" element={<Navigate to="/about" replace />} />
        <Route path="/meet-our-directors/" element={<Navigate to="/about" replace />} />
        <Route path="/management" element={<Navigate to="/meet-our-team" replace />} />
        <Route path="/management/" element={<Navigate to="/meet-our-team" replace />} />
        <Route path="/meet-our-doctors/" element={<Navigate to="/find-doctors" replace />} />
        <Route path="/doctors/dr-a-bladbin" element={<Navigate to="/leadership/dr-a-bladbin-chairman-founder" replace />} />
        <Route path="/doctors/dr-a-bladbin/" element={<Navigate to="/leadership/dr-a-bladbin-chairman-founder" replace />} />
        <Route path="/doctors/dr-c-binila-asir" element={<Navigate to="/leadership/dr-c-binila-bladbin-managing-director" replace />} />
        <Route path="/doctors/dr-c-binila-asir/" element={<Navigate to="/leadership/dr-c-binila-bladbin-managing-director" replace />} />
        <Route path="/doctors/*" element={<Navigate to="/find-doctors" replace />} />
        <Route path="/contact-jerush-dentofacial-cosmetic-laser-centre" element={<Navigate to="/contact" replace />} />
        <Route path="/contact-jerush-dentofacial-cosmetic-laser-centre/" element={<Navigate to="/contact" replace />} />
        <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
        <Route path="/contact-us/" element={<Navigate to="/contact" replace />} />
        <Route path="/book-appointment" element={<Navigate to="/contact" replace />} />
        <Route path="/book-appointment/" element={<Navigate to="/contact" replace />} />
        <Route path="/patient-results" element={<Navigate to="/smile-transformations" replace />} />
        <Route path="/patient-results/" element={<Navigate to="/smile-transformations" replace />} />
        <Route path="/testimonials" element={<Navigate to="/reviews" replace />} />
        <Route path="/testimonials/" element={<Navigate to="/reviews" replace />} />
        <Route path="/blogs" element={<Navigate to="/treatments" replace />} />
        <Route path="/blogs/*" element={<Navigate to="/treatments" replace />} />
        <Route path="/services" element={<Navigate to="/treatments" replace />} />
        <Route path="/services/" element={<Navigate to="/treatments" replace />} />
        <Route path="/services/page/*" element={<Navigate to="/treatments" replace />} />
        <Route path="/services/carbon-peel-laser-treatment" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />
        <Route path="/services/carbon-peel-laser-treatment/" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/carbon-peel-laser" replace />} />
        <Route path="/services/clear-alignes-jerushaligne" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/services/clear-alignes-jerushaligne/" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/services/invisible-aligner" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/services/invisible-aligner/" element={<Navigate to="/dental-care/orthodontic-care/clear-aligners-jerushaligne" replace />} />
        <Route path="/services/cleft-lip-palate-surgery" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
        <Route path="/services/cleft-lip-palate-surgery/" element={<Navigate to="/dental-care/oral-maxillofacial-care/cleft-lip-palate-surgery" replace />} />
        <Route path="/services/composite-restorations" element={<Navigate to="/treatments/tooth-coloured-restorations" replace />} />
        <Route path="/services/composite-restorations/" element={<Navigate to="/treatments/tooth-coloured-restorations" replace />} />
        <Route path="/services/dental-dentures" element={<Navigate to="/dental-care/geriatric-dentistry/dentures" replace />} />
        <Route path="/services/dental-dentures/" element={<Navigate to="/dental-care/geriatric-dentistry/dentures" replace />} />
        <Route path="/services/dental-implant" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
        <Route path="/services/dental-implant/" element={<Navigate to="/dental-care/prosthodontic-care/dental-implants" replace />} />
        <Route path="/services/face-analyser" element={<Navigate to="/technologies" replace />} />
        <Route path="/services/face-analyser/" element={<Navigate to="/technologies" replace />} />
        <Route path="/services/hair-analyzers" element={<Navigate to="/technologies" replace />} />
        <Route path="/services/hair-analyzers/" element={<Navigate to="/technologies" replace />} />
        <Route path="/services/face-gfc" element={<Navigate to="/treatments?category=cosmetic" replace />} />
        <Route path="/services/face-gfc/" element={<Navigate to="/treatments?category=cosmetic" replace />} />
        <Route path="/services/facial-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/services/facial-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/facial-surgery" replace />} />
        <Route path="/services/fixed-partial-denture" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/services/fixed-partial-denture/" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/services/fixed-partial-dentures" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/services/fixed-partial-dentures/" element={<Navigate to="/dental-care/prosthodontic-care/fixed-partial-dentures" replace />} />
        <Route path="/services/gfc-hair-treatment" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />
        <Route path="/services/gfc-hair-treatment/" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />
        <Route path="/services/hair-gfc" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />
        <Route path="/services/hair-gfc/" element={<Navigate to="/hair-care/growth-factor-therapy/gfc-hair" replace />} />
        <Route path="/services/hair-reduction-treatments" element={<Navigate to="/treatments/full-body-laser-hair-reduction" replace />} />
        <Route path="/services/hair-reduction-treatments/" element={<Navigate to="/treatments/full-body-laser-hair-reduction" replace />} />
        <Route path="/services/laser-light-hair" element={<Navigate to="/treatments/full-body-laser-hair-reduction" replace />} />
        <Route path="/services/laser-light-hair/" element={<Navigate to="/treatments/full-body-laser-hair-reduction" replace />} />
        <Route path="/services/hydrafacial-treatment" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/hydrafacial" replace />} />
        <Route path="/services/hydrafacial-treatment/" element={<Navigate to="/skin-care/skin-glow-and-rejuvenation/hydrafacial" replace />} />
        <Route path="/services/jacket-crowns" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
        <Route path="/services/jacket-crowns/" element={<Navigate to="/dental-care/prosthodontic-care/dental-crowns-bridges" replace />} />
        <Route path="/services/laser-bleaching" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
        <Route path="/services/laser-bleaching/" element={<Navigate to="/dental-care/cosmetic-dentistry/smile-designing" replace />} />
        <Route path="/services/nose-lip-correction-surgery" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />
        <Route path="/services/nose-lip-correction-surgery/" element={<Navigate to="/skin-care/cosmetic-surgery/lip-correction-surgery" replace />} />
        <Route path="/services/root-canal-treatment" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/services/root-canal-treatment/" element={<Navigate to="/dental-care/endodontic-care/single-visit-root-canal-treatment" replace />} />
        <Route path="/services/skin-whitening-treatment-trichy" element={<Navigate to="/treatments/skin-whitening-treatment" replace />} />
        <Route path="/services/skin-whitening-treatment-trichy/" element={<Navigate to="/treatments/skin-whitening-treatment" replace />} />
        <Route path="/services/:id" element={<TreatmentDetailPage />} />
        <Route path="/services/:id/" element={<TreatmentDetailPage />} />

        <Route path="/leadership/dr-a-bladbin-chairman-founder" element={<DrBladbinPage />} />
        <Route path="/leadership/dr-c-binila-bladbin-managing-director" element={<DrBinilaPage />} />
        <Route path="/leadership/dr-a-prabin-chief-executive-officer" element={<DrPrabinPage />} />
        <Route path="/leadership/mr-rajesh-kumar-pious-manager-jerush-groups" element={<MrRajeshKumarPage />} />

        {/* Dedicated Transformations Pages */}
        <Route path="/smile-transformations" element={<SmileTransformationsPage />} />
        <Route path="/transformations/smile" element={<Navigate to="/smile-transformations" replace />} />

        <Route path="/cosmetic-resurfacing" element={<CosmeticResurfacingPage />} />
        <Route path="/transformations/cosmetic-resurfacing" element={<Navigate to="/cosmetic-resurfacing" replace />} />
        <Route path="/transformations/skin" element={<Navigate to="/cosmetic-resurfacing" replace />} />

        <Route path="/hair-regrowth-results" element={<HairRegrowthResultsPage />} />
        <Route path="/transformations/hair-regrowth" element={<Navigate to="/hair-regrowth-results" replace />} />
        <Route path="/transformations/hair" element={<Navigate to="/hair-regrowth-results" replace />} />

        <Route path="/body-contouring-cases" element={<BodyContouringCasesPage />} />
        <Route path="/transformations/body-contouring" element={<Navigate to="/body-contouring-cases" replace />} />
        <Route path="/transformations/body" element={<Navigate to="/body-contouring-cases" replace />} />

        <Route path="/smile-stories" element={<SmileStoriesPage />} />
        <Route path="/transformations" element={<Navigate to="/smile-transformations" replace />} />
        <Route path="/before-after" element={<Navigate to="/smile-transformations" replace />} />
        <Route path="/gallery" element={<Navigate to="/smile-transformations" replace />} />
        <Route path="/camps" element={<DentalCampsPage />} />
        <Route path="/dental-camps" element={<DentalCampsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventSlug" element={<EventsPage />} />
        <Route path="/medical-tourism" element={<MedicalTourismPage />} />
        <Route path="/medical-tourism/" element={<MedicalTourismPage />} />
        <Route path="/video-testimonials" element={<VideoTestimonialsPage />} />
        <Route path="/blog" element={<BlogsPage />} />
        <Route path="/blog/" element={<BlogsPage />} />
        <Route path="/blog/:slug" element={<BlogDetailsPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
        <Route path="/careers" element={<CareersPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/meet-our-team" element={<TeamPage />} />
        <Route path="/team" element={<Navigate to="/meet-our-team" replace />} />
        <Route path="/staff-profiles" element={<AdminStaffProfiles standalone={true} />} />
        <Route path="/staff" element={<Navigate to="/staff-profiles" replace />} />
        <Route path="/editorial-standards" element={<EditorialStandardsPage />} />
        <Route path="/clinical-editorial-standards" element={<Navigate to="/editorial-standards" replace />} />
        <Route path="/medical-editorial-policy" element={<Navigate to="/editorial-standards" replace />} />
        <Route path="/editorial-policy" element={<Navigate to="/editorial-standards" replace />} />
        <Route path="/terms-conditions" element={<TermsConditionsPage />} />
        <Route path="/terms-of-use" element={<Navigate to="/terms-conditions" replace />} />
        <Route path="/terms" element={<Navigate to="/terms-conditions" replace />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
        {/* Topic-Matched Legacy WordPress Pages, Categories & Pre-Malware Blog Redirects */}
        {LEGACY_WP_REDIRECTS.map(([fromPath, toPath]) => (
          <React.Fragment key={fromPath}>
            <Route path={fromPath} element={<Navigate to={toPath} replace />} />
            <Route path={`${fromPath}/`} element={<Navigate to={toPath} replace />} />
          </React.Fragment>
        ))}
        <Route path="/category/*" element={<Navigate to="/treatments" replace />} />

        {/* Fallback route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}


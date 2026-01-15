import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { personasApi, ApiClientError } from '../api';
import { StepIndicator, FormField, TextInput, TextArea, Select, TagInput, CheckboxGroup } from '../components/forms';
import { DraftRestorePrompt } from '../components/ui';
import { useFormDraft } from '../hooks';
import type { PersonaCreate } from '../types';

const STEPS = [
  { id: 1, title: 'Basic Info' },
  { id: 2, title: 'Demographics' },
  { id: 3, title: 'Personality' },
  { id: 4, title: 'Technology' },
  { id: 5, title: 'Review' },
];

const AGE_RANGES = [
  { value: '18-24', label: '18-24 years' },
  { value: '25-34', label: '25-34 years' },
  { value: '35-44', label: '35-44 years' },
  { value: '45-54', label: '45-54 years' },
  { value: '55-64', label: '55-64 years' },
  { value: '65+', label: '65+ years' },
];

const EDUCATION_LEVELS = [
  { value: 'High school', label: 'High School' },
  { value: 'Some college', label: 'Some College' },
  { value: 'Bachelor\'s degree', label: 'Bachelor\'s Degree' },
  { value: 'Master\'s degree', label: 'Master\'s Degree' },
  { value: 'Doctorate', label: 'Doctorate' },
  { value: 'Vocational training', label: 'Vocational Training' },
];

const COMMUNICATION_STYLES = [
  { value: 'Direct', label: 'Direct - Gets straight to the point' },
  { value: 'Formal', label: 'Formal - Professional and structured' },
  { value: 'Casual', label: 'Casual - Friendly and relaxed' },
  { value: 'Detailed', label: 'Detailed - Thorough explanations' },
];

const DECISION_STYLES = [
  { value: 'Analytical', label: 'Analytical - Data-driven decisions' },
  { value: 'Intuitive', label: 'Intuitive - Gut feeling based' },
  { value: 'Collaborative', label: 'Collaborative - Seeks input from others' },
  { value: 'Cautious', label: 'Cautious - Takes time to decide' },
];

const TECH_SAVVINESS = [
  { value: 'Beginner', label: 'Beginner - Basic digital skills' },
  { value: 'Intermediate', label: 'Intermediate - Comfortable with technology' },
  { value: 'Advanced', label: 'Advanced - Tech enthusiast' },
];

const DEVICES = [
  { value: 'Smartphone', label: 'Smartphone' },
  { value: 'Tablet', label: 'Tablet' },
  { value: 'Laptop', label: 'Laptop' },
  { value: 'Desktop', label: 'Desktop' },
];

const USAGE_FREQUENCY = [
  { value: 'Daily', label: 'Daily' },
  { value: 'Weekly', label: 'Weekly' },
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Rarely', label: 'Rarely' },
];

const ATTENTION_SPAN = [
  { value: 'Short', label: 'Short - Prefers quick interactions' },
  { value: 'Medium', label: 'Medium - Moderate patience' },
  { value: 'Long', label: 'Long - Patient and thorough' },
];

const RISK_TOLERANCE = [
  { value: 'Conservative', label: 'Conservative - Prefers proven solutions' },
  { value: 'Moderate', label: 'Moderate - Open to some new things' },
  { value: 'Adventurous', label: 'Adventurous - Eager to try new things' },
];

const ACCESSIBILITY_NEEDS = [
  { value: 'None', label: 'None' },
  { value: 'Wheelchair user', label: 'Wheelchair user' },
  { value: 'Visual impairment', label: 'Visual impairment' },
  { value: 'Hearing impairment', label: 'Hearing impairment' },
  { value: 'Cognitive disability', label: 'Cognitive disability' },
];

const ASSISTIVE_TECHNOLOGY = [
  { value: 'None', label: 'None' },
  { value: 'Screen reader', label: 'Screen reader' },
  { value: 'Voice control', label: 'Voice control' },
  { value: 'Hearing aids', label: 'Hearing aids' },
];

const HOUSEHOLD_TYPES = [
  { value: 'Single', label: 'Single' },
  { value: 'Couple', label: 'Couple' },
  { value: 'Family with children', label: 'Family with children' },
  { value: 'Multi-generational', label: 'Multi-generational' },
  { value: 'Shared housing', label: 'Shared housing' },
];

const EMPLOYMENT_STATUS = [
  { value: 'Employed full-time', label: 'Employed full-time' },
  { value: 'Employed part-time', label: 'Employed part-time' },
  { value: 'Self-employed', label: 'Self-employed' },
  { value: 'Student', label: 'Student' },
  { value: 'Retired', label: 'Retired' },
  { value: 'Unemployed', label: 'Unemployed' },
];

const HOUSING_SITUATION = [
  { value: 'Owner', label: 'Owner' },
  { value: 'Renter', label: 'Renter' },
];

const INCOME_LEVEL = [
  { value: 'Low', label: 'Low' },
  { value: 'Middle', label: 'Middle' },
  { value: 'High', label: 'High' },
];

const ETHNICITY_OPTIONS = [
  { value: 'German', label: 'German' },
  { value: 'Turkish-German', label: 'Turkish-German' },
  { value: 'Greek', label: 'Greek' },
  { value: 'Italian', label: 'Italian' },
  { value: 'Balkan (Serbian/Croatian)', label: 'Balkan (Serbian/Croatian)' },
  { value: 'Middle Eastern (Arab/Persian)', label: 'Middle Eastern (Arab/Persian)' },
  { value: 'Asian (Chinese/Indian/Vietnamese/Korean)', label: 'Asian (Chinese/Indian/Vietnamese/Korean)' },
  { value: 'Eastern European (Polish/Romanian/Russian)', label: 'Eastern European (Polish/Romanian/Russian)' },
  { value: 'Mixed heritage', label: 'Mixed heritage' },
  { value: 'Other', label: 'Other' },
];

interface FormData {
  id: string;
  name: string;
  system_prompt: string;
  age_range: string;
  occupation: string;
  education: string;
  traits: string[];
  communication_style: string;
  decision_making_style: string;
  tech_savviness: string;
  preferred_devices: string[];
  background: string;
  values: string[];
  goals: string[];
  frustrations: string[];
  usage_frequency: string;
  attention_span: string;
  risk_tolerance: string;
  // New categories
  accessibility_needs: string;
  assistive_technology: string;
  ethnicity: string;
  sexual_orientation: string;
  gender_identity: string;
  household_type: string;
  dependents: string;
  employment_status: string;
  housing_situation: string;
  income_level: string;
}

const initialFormData: FormData = {
  id: '',
  name: '',
  system_prompt: '',
  age_range: '',
  occupation: '',
  education: '',
  traits: [],
  communication_style: '',
  decision_making_style: '',
  tech_savviness: '',
  preferred_devices: [],
  background: '',
  values: [],
  goals: [],
  frustrations: [],
  usage_frequency: '',
  attention_span: '',
  risk_tolerance: '',
  // New categories
  accessibility_needs: '',
  assistive_technology: '',
  ethnicity: '',
  sexual_orientation: '',
  gender_identity: '',
  household_type: '',
  dependents: '',
  employment_status: '',
  housing_situation: '',
  income_level: '',
};

export function CreatePersonaPage() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Draft saving
  const {
    showRestorePrompt,
    draftSavedAt,
    saveDraft,
    loadDraft,
    clearDraft,
    dismissRestorePrompt,
  } = useFormDraft<FormData>('create_persona');

  // Save draft whenever form data changes (after initial load)
  useEffect(() => {
    // Only save if form has been modified (has some data)
    if (formData.name || formData.system_prompt || formData.occupation) {
      saveDraft(formData);
    }
  }, [formData, saveDraft]);

  // Handle restore draft
  const handleRestoreDraft = () => {
    const draft = loadDraft();
    if (draft) {
      setFormData(draft as FormData);
      toast.success('Draft restored');
    }
  };

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const generateId = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .slice(0, 30);
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (step === 1) {
      if (!formData.name.trim()) newErrors.name = 'Name is required';
      if (!formData.system_prompt.trim()) newErrors.system_prompt = 'System prompt is required';
    }

    if (step === 2) {
      if (!formData.age_range) newErrors.age_range = 'Age range is required';
      if (!formData.occupation.trim()) newErrors.occupation = 'Occupation is required';
    }

    if (step === 3) {
      if (formData.traits.length === 0) newErrors.traits = 'Add at least one personality trait';
      if (!formData.communication_style) newErrors.communication_style = 'Communication style is required';
    }

    if (step === 4) {
      if (!formData.tech_savviness) newErrors.tech_savviness = 'Tech savviness is required';
      if (formData.preferred_devices.length === 0) newErrors.preferred_devices = 'Select at least one device';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 1 && !formData.id) {
        updateField('id', generateId(formData.name));
      }
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    const personaData: PersonaCreate = {
      id: formData.id || generateId(formData.name),
      name: formData.name,
      system_prompt: formData.system_prompt,
      temperature_offset: 0,
      demographics: {
        age_range: formData.age_range || null,
        occupation: formData.occupation || null,
        education: formData.education || null,
      },
      personality: {
        traits: formData.traits,
        communication_style: formData.communication_style || null,
        decision_making_style: formData.decision_making_style || null,
      },
      technology: {
        tech_savviness: formData.tech_savviness || null,
        preferred_devices: formData.preferred_devices,
      },
      values_and_goals: {
        background: formData.background || null,
        values: formData.values,
        goals: formData.goals,
        frustrations: formData.frustrations,
      },
      behavior: {
        usage_frequency: formData.usage_frequency || null,
        attention_span: formData.attention_span || null,
        risk_tolerance: formData.risk_tolerance || null,
      },
      accessibility: {
        accessibility_needs: formData.accessibility_needs || null,
        assistive_technology: formData.assistive_technology || null,
      },
      identity: {
        ethnicity: formData.ethnicity || null,
        sexual_orientation: formData.sexual_orientation || null,
        gender_identity: formData.gender_identity || null,
      },
      family: {
        household_type: formData.household_type || null,
        dependents: formData.dependents || null,
      },
      socioeconomic: {
        employment_status: formData.employment_status || null,
        housing_situation: formData.housing_situation || null,
        income_level: formData.income_level || null,
      },
    };

    try {
      setIsSubmitting(true);
      setSubmitError(null);
      await personasApi.create(personaData);
      clearDraft(); // Clear saved draft on success
      toast.success(`Persona "${formData.name}" created successfully`);
      navigate('/personas');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setSubmitError(err.detail || 'Failed to create persona');
        toast.error(err.detail || 'Failed to create persona');
      } else {
        setSubmitError('Failed to create persona. Please try again.');
        toast.error('Failed to create persona');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to="/personas" className="text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Persona</h1>
          <p className="text-gray-600 mt-1">Define a new AI persona for feedback collection</p>
        </div>
      </div>

      {/* Draft Restore Prompt */}
      {showRestorePrompt && (
        <DraftRestorePrompt
          savedAt={draftSavedAt}
          onRestore={handleRestoreDraft}
          onDiscard={dismissRestorePrompt}
        />
      )}

      {/* Step Indicator */}
      <StepIndicator steps={STEPS} currentStep={currentStep} />

      {/* Form Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        {/* Step 1: Basic Info */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>

            <FormField label="Persona Name" htmlFor="name" required error={errors.name}>
              <TextInput
                id="name"
                value={formData.name}
                onChange={(v) => updateField('name', v)}
                placeholder="e.g., Sarah - Busy Working Parent"
                error={!!errors.name}
              />
            </FormField>

            <FormField
              label="System Prompt"
              htmlFor="system_prompt"
              required
              error={errors.system_prompt}
              hint="Describe who this persona is and how they should respond"
            >
              <TextArea
                id="system_prompt"
                value={formData.system_prompt}
                onChange={(v) => updateField('system_prompt', v)}
                placeholder="You are a working parent juggling career and family. You value efficiency and simplicity..."
                rows={4}
                error={!!errors.system_prompt}
              />
            </FormField>
          </div>
        )}

        {/* Step 2: Demographics */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Demographics</h2>

            <FormField label="Age Range" htmlFor="age_range" required error={errors.age_range}>
              <Select
                id="age_range"
                value={formData.age_range}
                onChange={(v) => updateField('age_range', v)}
                options={AGE_RANGES}
                placeholder="Select age range"
                error={!!errors.age_range}
              />
            </FormField>

            <FormField label="Occupation" htmlFor="occupation" required error={errors.occupation}>
              <TextInput
                id="occupation"
                value={formData.occupation}
                onChange={(v) => updateField('occupation', v)}
                placeholder="e.g., Marketing Manager"
                error={!!errors.occupation}
              />
            </FormField>

            <FormField label="Education" htmlFor="education">
              <Select
                id="education"
                value={formData.education}
                onChange={(v) => updateField('education', v)}
                options={EDUCATION_LEVELS}
                placeholder="Select education level"
              />
            </FormField>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-base font-medium text-gray-900 mb-4">Identity & Accessibility</h3>

              <div className="space-y-4">
                <FormField label="Ethnicity / Cultural Background" htmlFor="ethnicity">
                  <Select
                    id="ethnicity"
                    value={formData.ethnicity}
                    onChange={(v) => updateField('ethnicity', v)}
                    options={ETHNICITY_OPTIONS}
                    placeholder="Select ethnicity"
                  />
                </FormField>

                <FormField label="Sexual Orientation" htmlFor="sexual_orientation">
                  <TextInput
                    id="sexual_orientation"
                    value={formData.sexual_orientation}
                    onChange={(v) => updateField('sexual_orientation', v)}
                    placeholder="e.g., Heterosexual, Gay, Lesbian, Bisexual, etc."
                  />
                </FormField>

                <FormField label="Gender Identity" htmlFor="gender_identity">
                  <TextInput
                    id="gender_identity"
                    value={formData.gender_identity}
                    onChange={(v) => updateField('gender_identity', v)}
                    placeholder="e.g., Male, Female, Non-binary, etc."
                  />
                </FormField>

                <FormField label="Accessibility Needs" htmlFor="accessibility_needs">
                  <Select
                    id="accessibility_needs"
                    value={formData.accessibility_needs}
                    onChange={(v) => updateField('accessibility_needs', v)}
                    options={ACCESSIBILITY_NEEDS}
                    placeholder="Select accessibility needs"
                  />
                </FormField>

                <FormField label="Assistive Technology" htmlFor="assistive_technology">
                  <Select
                    id="assistive_technology"
                    value={formData.assistive_technology}
                    onChange={(v) => updateField('assistive_technology', v)}
                    options={ASSISTIVE_TECHNOLOGY}
                    placeholder="Select assistive technology"
                  />
                </FormField>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-base font-medium text-gray-900 mb-4">Family & Household</h3>

              <div className="space-y-4">
                <FormField label="Household Type" htmlFor="household_type">
                  <Select
                    id="household_type"
                    value={formData.household_type}
                    onChange={(v) => updateField('household_type', v)}
                    options={HOUSEHOLD_TYPES}
                    placeholder="Select household type"
                  />
                </FormField>

                <FormField label="Dependents" htmlFor="dependents">
                  <TextInput
                    id="dependents"
                    value={formData.dependents}
                    onChange={(v) => updateField('dependents', v)}
                    placeholder="e.g., 2 children under 10, Elderly parent, None"
                  />
                </FormField>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <h3 className="text-base font-medium text-gray-900 mb-4">Socioeconomic Context</h3>

              <div className="space-y-4">
                <FormField label="Employment Status" htmlFor="employment_status">
                  <Select
                    id="employment_status"
                    value={formData.employment_status}
                    onChange={(v) => updateField('employment_status', v)}
                    options={EMPLOYMENT_STATUS}
                    placeholder="Select employment status"
                  />
                </FormField>

                <FormField label="Housing Situation" htmlFor="housing_situation">
                  <Select
                    id="housing_situation"
                    value={formData.housing_situation}
                    onChange={(v) => updateField('housing_situation', v)}
                    options={HOUSING_SITUATION}
                    placeholder="Select housing situation"
                  />
                </FormField>

                <FormField label="Income Level" htmlFor="income_level">
                  <Select
                    id="income_level"
                    value={formData.income_level}
                    onChange={(v) => updateField('income_level', v)}
                    options={INCOME_LEVEL}
                    placeholder="Select income level"
                  />
                </FormField>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Personality */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Personality</h2>

            <FormField
              label="Personality Traits"
              htmlFor="traits"
              required
              error={errors.traits}
              hint="Press Enter to add each trait"
            >
              <TagInput
                id="traits"
                value={formData.traits}
                onChange={(v) => updateField('traits', v)}
                placeholder="e.g., Pragmatic, Patient, Detail-oriented"
              />
            </FormField>

            <FormField label="Communication Style" htmlFor="communication_style" required error={errors.communication_style}>
              <Select
                id="communication_style"
                value={formData.communication_style}
                onChange={(v) => updateField('communication_style', v)}
                options={COMMUNICATION_STYLES}
                placeholder="Select communication style"
                error={!!errors.communication_style}
              />
            </FormField>

            <FormField label="Decision Making Style" htmlFor="decision_making_style">
              <Select
                id="decision_making_style"
                value={formData.decision_making_style}
                onChange={(v) => updateField('decision_making_style', v)}
                options={DECISION_STYLES}
                placeholder="Select decision style"
              />
            </FormField>

            <FormField label="Background" htmlFor="background" hint="Brief background story for context">
              <TextArea
                id="background"
                value={formData.background}
                onChange={(v) => updateField('background', v)}
                placeholder="e.g., Works full-time while managing two kids. Uses mobile apps for everything to save time."
                rows={3}
              />
            </FormField>
          </div>
        )}

        {/* Step 4: Technology & Behavior */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Technology & Behavior</h2>

            <FormField label="Tech Savviness" htmlFor="tech_savviness" required error={errors.tech_savviness}>
              <Select
                id="tech_savviness"
                value={formData.tech_savviness}
                onChange={(v) => updateField('tech_savviness', v)}
                options={TECH_SAVVINESS}
                placeholder="Select tech level"
                error={!!errors.tech_savviness}
              />
            </FormField>

            <FormField label="Preferred Devices" required error={errors.preferred_devices}>
              <CheckboxGroup
                options={DEVICES}
                value={formData.preferred_devices}
                onChange={(v) => updateField('preferred_devices', v)}
              />
            </FormField>

            <FormField label="Usage Frequency" htmlFor="usage_frequency">
              <Select
                id="usage_frequency"
                value={formData.usage_frequency}
                onChange={(v) => updateField('usage_frequency', v)}
                options={USAGE_FREQUENCY}
                placeholder="How often do they use digital services?"
              />
            </FormField>

            <FormField label="Attention Span" htmlFor="attention_span">
              <Select
                id="attention_span"
                value={formData.attention_span}
                onChange={(v) => updateField('attention_span', v)}
                options={ATTENTION_SPAN}
                placeholder="Select attention span"
              />
            </FormField>

            <FormField label="Risk Tolerance" htmlFor="risk_tolerance">
              <Select
                id="risk_tolerance"
                value={formData.risk_tolerance}
                onChange={(v) => updateField('risk_tolerance', v)}
                options={RISK_TOLERANCE}
                placeholder="Select risk tolerance"
              />
            </FormField>
          </div>
        )}

        {/* Step 5: Review */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Review Persona</h2>

            {submitError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                {submitError}
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-4 space-y-4">
              {/* Basic Info */}
              <div>
                <h3 className="font-medium text-gray-900">Basic Info</h3>
                <p className="text-sm text-gray-600 mt-1"><strong>Name:</strong> {formData.name}</p>
                <p className="text-sm text-gray-600"><strong>ID:</strong> {formData.id || generateId(formData.name)}</p>
              </div>

              {/* Demographics */}
              <div>
                <h3 className="font-medium text-gray-900">Demographics</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {formData.age_range} | {formData.occupation} {formData.education && `| ${formData.education}`}
                </p>
              </div>

              {/* Personality */}
              <div>
                <h3 className="font-medium text-gray-900">Personality</h3>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {formData.traits.map((trait) => (
                    <span key={trait} className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                      {trait}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {formData.communication_style} communication
                  {formData.decision_making_style && ` | ${formData.decision_making_style} decisions`}
                </p>
              </div>

              {/* Technology */}
              <div>
                <h3 className="font-medium text-gray-900">Technology</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {formData.tech_savviness} | {formData.preferred_devices.join(', ')}
                </p>
                {formData.usage_frequency && (
                  <p className="text-sm text-gray-600">Uses services: {formData.usage_frequency}</p>
                )}
              </div>

              {/* System Prompt */}
              <div>
                <h3 className="font-medium text-gray-900">System Prompt</h3>
                <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{formData.system_prompt}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center gap-4">
            <Link to="/personas" className="text-gray-500 hover:text-gray-700">
              Cancel
            </Link>
            {currentStep > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Back
              </button>
            )}
          </div>

          {currentStep < STEPS.length ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-medium"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Creating...
                </>
              ) : (
                'Create Persona'
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

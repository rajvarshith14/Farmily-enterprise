export interface TutorialStep {
    targetId: string;
    instructionKey: string;
    voiceKey: string;
    advanceTrigger: 'click' | 'change' | 'timeout' | 'wait_for_value';
    timeoutDuration?: number;
    skipIfPrefilled?: boolean;
}

export const toolsTutorialConfig: Record<string, TutorialStep[]> = {
    'crop-doctor': [
        { targetId: 'tutorial-crop-doctor-camera', instructionKey: 'tutorial.cropDoctorStep1Instruction', voiceKey: 'tutorial.cropDoctorStep1Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-crop-doctor-preview', instructionKey: 'tutorial.cropDoctorStep2Instruction', voiceKey: 'tutorial.cropDoctorStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-crop-doctor-loading', instructionKey: 'tutorial.cropDoctorStep3Instruction', voiceKey: 'tutorial.cropDoctorStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 3000 },
        { targetId: 'tutorial-crop-doctor-result', instructionKey: 'tutorial.cropDoctorStep4Instruction', voiceKey: 'tutorial.cropDoctorStep4Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'fertilizer-calc': [
        { targetId: 'tutorial-fert-crop', instructionKey: 'tutorial.fertilizerCalcStep1Instruction', voiceKey: 'tutorial.fertilizerCalcStep1Voice', advanceTrigger: 'change', skipIfPrefilled: true },
        { targetId: 'tutorial-fert-area', instructionKey: 'tutorial.fertilizerCalcStep2Instruction', voiceKey: 'tutorial.fertilizerCalcStep2Voice', advanceTrigger: 'change', skipIfPrefilled: true },
        { targetId: 'tutorial-fert-calc-btn', instructionKey: 'tutorial.fertilizerCalcStep3Instruction', voiceKey: 'tutorial.fertilizerCalcStep3Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-fert-result', instructionKey: 'tutorial.fertilizerCalcStep4Instruction', voiceKey: 'tutorial.fertilizerCalcStep4Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'price-advisor': [
        { targetId: 'tutorial-price-crop', instructionKey: 'tutorial.aiPriceAdvisorStep1Instruction', voiceKey: 'tutorial.aiPriceAdvisorStep1Voice', advanceTrigger: 'change', skipIfPrefilled: true },
        { targetId: 'tutorial-price-btn', instructionKey: 'tutorial.aiPriceAdvisorStep2Instruction', voiceKey: 'tutorial.aiPriceAdvisorStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-price-result', instructionKey: 'tutorial.aiPriceAdvisorStep3Instruction', voiceKey: 'tutorial.aiPriceAdvisorStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'irrigation-planner': [
        { targetId: 'tutorial-irrig-soil', instructionKey: 'tutorial.irrigationPlannerStep1Instruction', voiceKey: 'tutorial.irrigationPlannerStep1Voice', advanceTrigger: 'change' },
        { targetId: 'tutorial-irrig-stage', instructionKey: 'tutorial.irrigationPlannerStep2Instruction', voiceKey: 'tutorial.irrigationPlannerStep2Voice', advanceTrigger: 'change', skipIfPrefilled: true },
        { targetId: 'tutorial-irrig-btn', instructionKey: 'tutorial.irrigationPlannerStep3Instruction', voiceKey: 'tutorial.irrigationPlannerStep3Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-irrig-result', instructionKey: 'tutorial.irrigationPlannerStep4Instruction', voiceKey: 'tutorial.irrigationPlannerStep4Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'seed-rate-calculator': [
        { targetId: 'tutorial-seed-method', instructionKey: 'tutorial.seedRateCalcStep1Instruction', voiceKey: 'tutorial.seedRateCalcStep1Voice', advanceTrigger: 'change' },
        { targetId: 'tutorial-seed-btn', instructionKey: 'tutorial.seedRateCalcStep2Instruction', voiceKey: 'tutorial.seedRateCalcStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-seed-result', instructionKey: 'tutorial.seedRateCalcStep3Instruction', voiceKey: 'tutorial.seedRateCalcStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'harvest-planner': [
        { targetId: 'tutorial-harvest-date', instructionKey: 'tutorial.harvestPlannerStep1Instruction', voiceKey: 'tutorial.harvestPlannerStep1Voice', advanceTrigger: 'change' },
        { targetId: 'tutorial-harvest-btn', instructionKey: 'tutorial.harvestPlannerStep2Instruction', voiceKey: 'tutorial.harvestPlannerStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-harvest-result', instructionKey: 'tutorial.harvestPlannerStep3Instruction', voiceKey: 'tutorial.harvestPlannerStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'govt-schemes': [
        { targetId: 'tutorial-govt-filter', instructionKey: 'tutorial.govtSchemesStep1Instruction', voiceKey: 'tutorial.govtSchemesStep1Voice', advanceTrigger: 'change' },
        { targetId: 'tutorial-govt-card1', instructionKey: 'tutorial.govtSchemesStep2Instruction', voiceKey: 'tutorial.govtSchemesStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-govt-detail', instructionKey: 'tutorial.govtSchemesStep3Instruction', voiceKey: 'tutorial.govtSchemesStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'loan-calculator': [
        { targetId: 'tutorial-loan-amount', instructionKey: 'tutorial.loanCalculatorStep1Instruction', voiceKey: 'tutorial.loanCalculatorStep1Voice', advanceTrigger: 'change' },
        { targetId: 'tutorial-loan-btn', instructionKey: 'tutorial.loanCalculatorStep2Instruction', voiceKey: 'tutorial.loanCalculatorStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-loan-result', instructionKey: 'tutorial.loanCalculatorStep3Instruction', voiceKey: 'tutorial.loanCalculatorStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'mandi-prices': [
        { targetId: 'tutorial-mandi-card1', instructionKey: 'tutorial.mandiPricesStep1Instruction', voiceKey: 'tutorial.mandiPricesStep1Voice', advanceTrigger: 'timeout', timeoutDuration: 4000 },
        { targetId: 'tutorial-mandi-high', instructionKey: 'tutorial.mandiPricesStep2Instruction', voiceKey: 'tutorial.mandiPricesStep2Voice', advanceTrigger: 'timeout', timeoutDuration: 4000 },
    ],
    'soil-health-tracker': [
        { targetId: 'tutorial-soil-input', instructionKey: 'tutorial.soilHealthStep1Instruction', voiceKey: 'tutorial.soilHealthStep1Voice', advanceTrigger: 'change' },
        { targetId: 'tutorial-soil-btn', instructionKey: 'tutorial.soilHealthStep2Instruction', voiceKey: 'tutorial.soilHealthStep2Voice', advanceTrigger: 'click' },
        { targetId: 'tutorial-soil-result', instructionKey: 'tutorial.soilHealthStep3Instruction', voiceKey: 'tutorial.soilHealthStep3Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'crop-rotation-planner': [
        { targetId: 'tutorial-rotation-crop', instructionKey: 'tutorial.cropRotationStep1Instruction', voiceKey: 'tutorial.cropRotationStep1Voice', advanceTrigger: 'change', skipIfPrefilled: true },
        { targetId: 'tutorial-rotation-result', instructionKey: 'tutorial.cropRotationStep2Instruction', voiceKey: 'tutorial.cropRotationStep2Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ],
    'crop-care': [
        { targetId: 'tutorial-care-stage', instructionKey: 'tutorial.cropCareStep1Instruction', voiceKey: 'tutorial.cropCareStep1Voice', advanceTrigger: 'change', skipIfPrefilled: true },
        { targetId: 'tutorial-care-result', instructionKey: 'tutorial.cropCareStep2Instruction', voiceKey: 'tutorial.cropCareStep2Voice', advanceTrigger: 'timeout', timeoutDuration: 5000 },
    ]
};

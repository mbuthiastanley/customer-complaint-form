// Wait for the DOM to fully load before running the script
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');

    // Helper function to get elements (safely handling potential nulls in test suites)
    const $ = selector => document.querySelector(selector);

    // 1. Core Validation Logic
    function validateForm() {
        const results = {};

        // full-name: not empty
        const fullName = $('#full-name');
        results['full-name'] = fullName ? fullName.value.trim() !== '' : false;

        // email: valid email address format
        const email = $('#email');
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        results['email'] = email ? emailRegex.test(email.value.trim()) : false;

        // order-no: 10 numbers starting with 2024 (e.g., 2024XXXXXX)
        const orderNo = $('#order-no');
        const orderRegex = /^2024\d{6}$/;
        results['order-no'] = orderNo ? orderRegex.test(orderNo.value.trim()) : false;

        // product-code: XX##-X###-XX# (X = letter, # = number)
        const productCode = $('#product-code');
        const productRegex = /^[A-Za-z]{2}\d{2}-[A-Za-z]\d{3}-[A-Za-z]{2}\d$/;
        results['product-code'] = productCode ? productRegex.test(productCode.value.trim()) : false;

        // quantity: positive integer (> 0)
        const quantity = $('#quantity');
        const qVal = quantity ? parseInt(quantity.value, 10) : 0;
        results['quantity'] = quantity ? (!isNaN(qVal) && Number.isInteger(qVal) && qVal > 0) : false;

        // complaints-group: at least one checkbox checked
        const complaintCheckboxes = document.querySelectorAll('#complaints-group input[type="checkbox"]');
        const isAnyComplaintChecked = Array.from(complaintCheckboxes).some(cb => cb.checked);
        results['complaints-group'] = isAnyComplaintChecked;

        // complaint-description: >= 20 chars if 'Other' checkbox is checked, else true
        const otherComplaintCheckbox = $('#complaint-other') || Array.from(complaintCheckboxes).find(cb => cb.value.toLowerCase() === 'other');
        const complaintDesc = $('#complaint-description');
        if (otherComplaintCheckbox && otherComplaintCheckbox.checked) {
            results['complaint-description'] = complaintDesc ? complaintDesc.value.trim().length >= 20 : false;
        } else {
            results['complaint-description'] = true; 
        }

        // solutions-group: a radio button is selected
        const solutionRadios = document.querySelectorAll('#solutions-group input[type="radio"]');
        const selectedRadio = Array.from(solutionRadios).find(r => r.checked);
        results['solutions-group'] = !!selectedRadio;

        // solution-description: >= 20 chars if 'Other' radio is selected, else true
        const solutionDesc = $('#solution-description');
        if (selectedRadio && selectedRadio.value.toLowerCase() === 'other') {
            results['solution-description'] = solutionDesc ? solutionDesc.value.trim().length >= 20 : false;
        } else {
            results['solution-description'] = true;
        }

        return results;
    }

    // 2. Comprehensive Validation Check
    function isValid(validationResults) {
        return Object.values(validationResults).every(status => status === true);
    }

    // Expose functions to global scope for testing environments if needed
    window.validateForm = validateForm;
    window.isValid = isValid;

    // 3. Helper to Apply Visual Border Styles
    function updateBorder(element, isValidState) {
        if (!element) return;
        element.style.borderColor = isValidState ? 'green' : 'red';
    }

    // Helper to find the target element/fieldset to style based on field key
    function getTargetElement(key) {
        if (key === 'complaints-group') return $('#complaints-group');
        if (key === 'solutions-group') return $('#solutions-group');
        return $(`#${key}`);
    }

    // 4. Handle "change" events on individual fields dynamically
    form.addEventListener('change', (event) => {
        const target = event.target;
        const currentValidation = validateForm();

        // Determine which field key to update based on where the change originated
        let keyToUpdate = target.id;

        if (target.closest('#complaints-group')) {
            keyToUpdate = 'complaints-group';
            // Also re-evaluate description dependency
            updateBorder($('#complaint-description'), currentValidation['complaint-description']);
        } else if (target.closest('#solutions-group')) {
            keyToUpdate = 'solutions-group';
            // Also re-evaluate description dependency
            updateBorder($('#solution-description'), currentValidation['solution-description']);
        }

        if (currentValidation.hasOwnProperty(keyToUpdate)) {
            const visualTarget = getTargetElement(keyToUpdate);
            updateBorder(visualTarget, currentValidation[keyToUpdate]);
        }
        
        // Special case: If user edits descriptions directly, update their borders immediately
        if (target.id === 'complaint-description' || target.id === 'solution-description') {
            updateBorder(target, currentValidation[target.id]);
        }
    });

    // 5. Handle Form Submission
    form.addEventListener('submit', (event) => {
        const validationResults = validateForm();
        const formIsAllValid = isValid(validationResults);

        if (!formIsAllValid) {
            event.preventDefault(); // Prevent submission if invalid

            // Highlight all fields based on full form validation state
            Object.keys(validationResults).forEach(key => {
                const visualTarget = getTargetElement(key);
                const fieldIsValid = validationResults[key];
                
                // Per requirements, only turn borders red if invalid on submit
                if (!fieldIsValid) {
                    updateBorder(visualTarget, false);
                } else {
                    updateBorder(visualTarget, true);
                }
            });
        }
    });
});
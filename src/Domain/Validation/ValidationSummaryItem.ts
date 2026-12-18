import { Validity } from '@src/view_models/Validity';

export interface ValidationSummaryItem {
	fieldName: string;
	validity: Validity;
	message: String;
	focusElement: string;
	scrollElement: string;
}

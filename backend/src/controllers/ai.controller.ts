import { Request, Response, NextFunction } from 'express';
import { AiService } from '../services/ai.service';
import { chatInquirySchema } from '../validators';

export class AiController {
  /**
   * Chat with KumbhSetu Smart Assistant
   */
  public static async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validated = chatInquirySchema.parse(req.body);
      const result = await AiService.answerQuestion(validated.message, validated.language);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Test AI Complaint Classification
   */
  public static async classifyComplaint(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { title, description } = req.body;
      const result = AiService.classifyComplaint(title || '', description || '');

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

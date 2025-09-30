import { Component, ChangeDetectionStrategy, signal, inject, computed } from '@angular/core';
import { AiService, ParsedAnalysis } from './services/ai.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Standalone is true by default in modern Angular.
  // Native control flow (@if, @for) and signal-based bindings are used,
  // so `CommonModule` and `FormsModule` are not required.
  imports: [FormsModule], 
  templateUrl: './app.component.html',
})
export class AppComponent {
  private aiService = inject(AiService);

  partnerA = signal('');
  partnerB = signal('');
  partnerC = signal('');
  addPartnerC = signal(false);

  spicyLevelA = signal<'mild' | 'medium' | 'hot' | 'extra-hot'>('medium');
  spicyLevelB = signal<'mild' | 'medium' | 'hot' | 'extra-hot'>('medium');
  spicyLevelC = signal<'mild' | 'medium' | 'hot' | 'extra-hot'>('medium');

  analysis = signal<ParsedAnalysis | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  imagePrompt = signal('');
  generatedImageUrl = signal<string | null>(null);
  isGeneratingImage = signal(false);
  imageError = signal<string | null>(null);

  canSubmit = computed(() => this.partnerA().trim().length > 0 && this.partnerB().trim().length > 0);

  lowestSpicyLevel = computed(() => {
    const levels = [this.spicyLevelA(), this.spicyLevelB()];
    if (this.addPartnerC()) levels.push(this.spicyLevelC());
    const order = { 'mild': 1, 'medium': 2, 'hot': 3, 'extra-hot': 4 };
    return levels.reduce((lowest, level) => order[level] < order[lowest] ? level : lowest);
  });

  async findMatch() {
    if (!this.canSubmit()) {
      return;
    }

    this.isLoading.set(true);
    this.analysis.set(null);
    this.error.set(null);

    try {
      const result = await this.aiService.getAnalysis(
        this.partnerA(),
        this.partnerB(),
        this.addPartnerC() ? this.partnerC() : undefined,
        this.lowestSpicyLevel()
      );
      this.analysis.set(result);
    } catch (e) {
      this.error.set('An error occurred while analyzing the inputs. Please try again.');
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  async generateImage() {
    if (!this.imagePrompt()) {
      return;
    }

    this.isGeneratingImage.set(true);
    this.generatedImageUrl.set(null);
    this.imageError.set(null);

    try {
      const imageUrl = await this.aiService.generateImage(this.imagePrompt());
      this.generatedImageUrl.set(imageUrl);
    } catch (e) {
      this.imageError.set('An error occurred while generating the image. Please try again.');
      console.error(e);
    } finally {
      this.isGeneratingImage.set(false);
    }
  }

  togglePartnerC() {
    this.addPartnerC.update(val => !val);
    if (!this.addPartnerC()) {
      this.partnerC.set('');
    }
  }

  reset() {
    this.partnerA.set('');
    this.partnerB.set('');
    this.partnerC.set('');
    this.addPartnerC.set(false);
    this.spicyLevelA.set('medium');
    this.spicyLevelB.set('medium');
    this.spicyLevelC.set('medium');
    this.analysis.set(null);
    this.error.set(null);
    this.isLoading.set(false);
    this.imagePrompt.set('');
    this.generatedImageUrl.set(null);
    this.isGeneratingImage.set(false);
    this.imageError.set(null);
  }
}

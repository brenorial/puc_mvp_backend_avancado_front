import { Button } from './ui/button';
import { Badge } from './ui/badge';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function CategoryFilter({ categories, selectedCategory, onCategoryChange }: CategoryFilterProps) {
  const formatCategory = (category: string) => {
    const categoryMap: Record<string, string> = {
      all: 'Todos',
      "men's clothing": 'Masculino',
      "women's clothing": 'Feminino',
      jewelery: 'Joias',
      electronics: 'Eletrônicos',
    };
    return categoryMap[category] || category;
  };

  return (
    <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-2xl">
      {categories.map((category) => (
        <Button
          key={category}
          variant={selectedCategory === category ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(category)}
          className={`
            transition-all duration-300 hover-scale
            ${selectedCategory === category 
              ? 'btn-hero shadow-glow' 
              : 'bg-background/60 hover:bg-blue-300/50 hover:text-blue border-border/50'
            }
          `}
        >
          {formatCategory(category)}
          {category !== 'all' && selectedCategory === category && (
            <Badge variant="secondary" className="ml-2 bg-white/20 text-primary-foreground">
              ✓
            </Badge>
          )}
        </Button>
      ))}
    </div>
  );
}
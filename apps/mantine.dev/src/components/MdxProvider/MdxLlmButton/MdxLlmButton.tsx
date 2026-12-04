import { Button } from '@mantine/core';

export function MdxLlmButton({ href }: { href: string }) {
  return (
    <Button
      size="lg"
      miw={300}
      variant="default"
      radius="md"
      component="a"
      href={href}
      target="_blank"
    >
      Migrate with LLM
    </Button>
  );
}

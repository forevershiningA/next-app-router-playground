import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AdjustmentsHorizontalIcon,
  DocumentTextIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import CreatorPublicationArtwork from '#/components/designs/CreatorPublicationArtwork';
import DesignCreatorCredit from '#/components/designs/DesignCreatorCredit';
import DesignDetailHeader, {
  DesignDetailImage,
  designDetailPageClass,
} from '#/components/designs/DesignDetailHeader';
import CreatorPriceQuote from '#/components/designs/CreatorPriceQuote';
import DesignsIndexMobileNavToggle from '#/components/designs/DesignsIndexMobileNavToggle';
import ServerDesignsTreeNav from '#/components/designs/ServerDesignsTreeNav';
import DesignViewTracker from '#/components/designs/DesignViewTracker';
import StartCreatorDesignButton from '#/components/designs/StartCreatorDesignButton';
import DesignContentSections from '#/components/designs/DesignContentSections';
import { getMaterialNameFromUrl } from '#/lib/material-utils';
import {
  getDesignDetailFeatures,
  getSimplifiedProductName,
} from '#/lib/design-detail-features';
import DesignDetailAccordion from '#/components/designs/DesignDetailAccordion';
import DesignDetailPanels from '#/components/designs/DesignDetailPanels';
import { getPublicCreatorPublications } from '#/lib/creator-publications';
import { getCreatorPublicationHref } from '#/lib/creator-publication-routes';
import {
  formatSlug,
  getCategoryDescription,
  getCategorySeoCopy,
  getCategoryTitle,
  getProductSeoInfo,
  getSeoReadyDesigns,
} from '#/lib/design-seo';

type Props = {
  params: Promise<{ productType: string; category: string; slug: string }>;
};

const getPublication = cache(async (slug: string) => {
  const id = /-([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.exec(slug)?.[1];
  if (!id) notFound();
  const [publication] = await getPublicCreatorPublications({ id });
  if (!publication) notFound();
  return publication;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const publication = await getPublication((await params).slug);
  return {
    title: publication.title,
    description: `${publication.title} by ${publication.creatorName}. View the memorial design and its price estimate.`,
    alternates: { canonical: getCreatorPublicationHref(publication) },
    robots: { index: false, follow: true },
  };
}

export default async function CreatorPublicationPage({ params }: Props) {
  const { productType, category, slug } = await params;
  const publication = await getPublication(slug);
  const href = getCreatorPublicationHref(publication);
  const imageHref =
    'savedImage' in publication.preview
      ? `/api/designs/creator/${publication.id}/preview.png`
      : undefined;
  if (`/designs/${productType}/${category}/creator/${slug}` !== href)
    redirect(href);
  const product =
    productType === 'creator-designs' ? null : getProductSeoInfo(productType);
  const themeCopy = product ? getCategorySeoCopy(category) : undefined;
  const configuration = publication.configuration;
  const shapeFile = configuration?.shapeUrl?.split('/').at(-1);
  const features = getDesignDetailFeatures({
    shape: shapeFile
      ? formatSlug(shapeFile.replace(/\.svg$/i, '').replace(/_/g, '-'))
      : null,
    product: product ? getSimplifiedProductName(product.name) : undefined,
    textAreas: publication.textAreas,
    motifs:
      configuration?.selectedMotifs
        ?.map(({ svgPath }) =>
          (svgPath.split('/').at(-1) ?? '')
            .replace(/\.svg$/i, '')
            .replace(/[_-]\d+$/, '')
            .replace(/[_-]/g, ' ')
            .toLowerCase(),
        )
        .filter(Boolean) ?? [],
  });
  const material =
    configuration?.headstoneMaterialUrl ?? configuration?.materialUrl;
  const thickness =
    configuration?.headstoneStyle === 'slant'
      ? configuration.slantThickness
      : configuration?.uprightThickness;
  const specs: Record<string, string> = {
    ...(material ? { Material: getMaterialNameFromUrl(material) } : {}),
    ...(product ? { Finish: product.finish } : {}),
    ...(configuration?.widthMm && configuration.heightMm
      ? {
          'Saved design size': `${configuration.widthMm} × ${configuration.heightMm} mm`,
        }
      : {}),
    ...(thickness ? { Thickness: `${thickness} mm` } : {}),
    ...(publication.canPersonalize
      ? { Customisation: 'Inscriptions, motifs and available product options' }
      : {}),
  };
  const catalog = getSeoReadyDesigns();
  const related = [
    ...catalog.filter(
      (design) =>
        design.productSlug === productType && design.category === category,
    ),
    ...catalog.filter(
      (design) =>
        design.productSlug !== productType && design.category === category,
    ),
    ...catalog.filter(
      (design) =>
        design.productSlug === productType && design.category !== category,
    ),
  ].slice(0, 6);
  const links = [
    { href: '/designs', title: 'Memorial Designs' },
    ...(!product
      ? []
      : [
          { href: `/designs/${productType}`, title: product.shortName },
          {
            href: `/designs/${productType}/${category}`,
            title: getCategoryTitle(category),
          },
        ]),
  ];

  return (
    <>
      <DesignViewTracker designId={publication.id} />
      <DesignsIndexMobileNavToggle />
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-[400px] md:block">
        <ServerDesignsTreeNav maxDesignLinksPerCategory={0} />
      </aside>
      <main className={designDetailPageClass}>
        <DesignDetailHeader
          title={publication.title}
          links={links}
          subtitle={
            product
              ? `${getCategoryTitle(category)} · ${product.name}`
              : undefined
          }
          credit={
            <DesignCreatorCredit
              creator={{
                slug: publication.creatorSlug,
                displayName: publication.creatorName,
                avatar: publication.creatorAvatar,
              }}
            />
          }
          preview={
            imageHref ? (
              <DesignDetailImage src={imageHref} title={publication.title} />
            ) : (
              <div className="w-full max-w-lg">
                <CreatorPublicationArtwork
                  preview={publication.preview}
                  title={publication.title}
                />
              </div>
            )
          }
          imageHref={imageHref}
          actions={
            <>
              <StartCreatorDesignButton
                designId={publication.id}
                available={publication.canPersonalize}
              />
              <a
                href="#price-quote"
                className="py-2 text-sm underline underline-offset-4"
              >
                Check Price Quote
              </a>
            </>
          }
          summary={product ? getCategoryDescription(category) : undefined}
          features={features}
        />
        <div className="design-detail-content container mx-auto max-w-7xl px-4 pb-8 md:px-8">
          <DesignDetailPanels>
            <DesignDetailAccordion
              title="About This Design"
              icon={DocumentTextIcon}
            >
              <p className="max-w-prose leading-relaxed">
                {publication.title} is a memorial design by{' '}
                {publication.creatorName}
                {product
                  ? ` in the ${getCategoryTitle(category)} collection`
                  : ''}
                . The preview shows the version published by the creator.
              </p>
            </DesignDetailAccordion>
            <DesignDetailAccordion
              title="Product Information"
              icon={InformationCircleIcon}
            >
              {product ? (
                <div className="max-w-prose space-y-3 leading-relaxed">
                  <h3 className="font-semibold">{product.name}</h3>
                  <p>{product.description}</p>
                  <p>Finish: {product.finish}</p>
                  <Link
                    href={`/designs/${productType}`}
                    className="inline-block underline underline-offset-4"
                  >
                    Browse this collection
                  </Link>
                </div>
              ) : (
                <p>
                  Review the published image and saved estimate for this creator
                  design.
                </p>
              )}
            </DesignDetailAccordion>
            <CreatorPriceQuote quote={publication.quote} />
            <DesignDetailAccordion
              title="Personalization Options"
              icon={AdjustmentsHorizontalIcon}
            >
              {publication.canPersonalize ? (
                <>
                  <p>
                    Open an editable copy to review the options available for
                    this design.
                  </p>
                  <ul className="mt-3 list-disc space-y-2 pl-5">
                    <li>Enter your own names, dates and dedication.</li>
                    <li>
                      Adjust the position and size of motifs and lettering.
                    </li>
                    <li>
                      Review available sizes, finishes and additions in the 3D
                      preview.
                    </li>
                  </ul>
                  <a
                    href="#design-title"
                    className="mt-4 inline-block underline underline-offset-4"
                  >
                    Go to Personalize design
                  </a>
                </>
              ) : (
                <p>
                  This publication is available to view in the gallery.
                  Personalization is currently unavailable.
                </p>
              )}
            </DesignDetailAccordion>
          </DesignDetailPanels>
          <DesignContentSections
            intro={
              themeCopy?.intro ??
              (product
                ? getCategoryDescription(category)
                : `${publication.title} by ${publication.creatorName}.`)
            }
            designNotes={{
              inscriptionGuidance:
                'Start with the name and dates, then check how much room remains for a verse or dedication.',
              fontGuidance:
                'Review the wording at the chosen size and check that each line stays easy to read.',
              motifGuidance:
                category === 'butterfly-memorial'
                  ? 'Leave clear space between the butterfly and the inscription so the wings and wording remain distinct.'
                  : 'Leave a clear space between motifs and lettering. Compare the balance at the size you plan to order.',
              photoGuidance:
                product?.kind === 'headstone' && publication.canPersonalize
                  ? 'If the chosen headstone supports a portrait, use a clear, high-resolution photo and check that it leaves room for the inscription.'
                  : '',
            }}
            specs={specs}
            compliance={{
              title: 'Cemetery Requirements',
              content:
                'Confirm the permitted materials, dimensions and installation requirements with the cemetery before ordering.',
            }}
            care={
              product?.finish.includes('granite')
                ? {
                    title: 'Care & Longevity',
                    content:
                      'Follow the care instructions for the selected finish. For routine cleaning, use water and a soft cloth and avoid abrasive cleaners.',
                  }
                : undefined
            }
            faq={[
              {
                question: 'Can I personalize this design?',
                answer: publication.canPersonalize
                  ? 'Choose Personalize design to open an editable copy and adjust the inscription, motifs and available options.'
                  : 'This design is available to view in the gallery. Personalization is currently unavailable.',
              },
              {
                question: 'What does the price quote include?',
                answer:
                  'The quote estimates the saved configuration in the currency shown. Changes to the design, delivery and installation can affect the final price.',
              },
            ]}
            relatedDesigns={related}
            sameCategoryDesigns={catalog
              .filter(
                (design) =>
                  design.category === category &&
                  design.productSlug === productType,
              )
              .slice(0, 4)}
            categoryTitle={getCategoryTitle(category)}
            categoryHref={
              product ? `/designs/${productType}/${category}` : undefined
            }
          />
        </div>
      </main>
    </>
  );
}

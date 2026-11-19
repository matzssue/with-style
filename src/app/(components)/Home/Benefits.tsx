import { benefitsData } from '@/constants/benefits'

export const Benefits = () => {
  return (
    <section className='w-full px-4'>
      <hr className='my-12 h-1 w-full border-0 bg-secondary' />
      <div className='my-12 w-full'>
        <ul className='flex justify-around gap-10 max-md:flex-col'>
          {benefitsData.map(({ icon, text }, i) => (
            <li
              key={text + i}
              className='flex flex-1 flex-col items-center gap-y-5 text-center'
            >
              {icon}
              <p className='max-w-xl text-xl max-lg:text-lg'>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

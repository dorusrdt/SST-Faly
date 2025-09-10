import { addMonths, format } from 'date-fns';

export const corporateService = {
  getCorporate: async () => {
    try {
      const res = await fetch(`/api/corporate/`);
      if (!res.ok) {
        throw new Error('Failed to fetch corporate data');
      }

      const corporateRes = await res.json();

      if (!Array.isArray(corporateRes) || corporateRes.length === 0) {
        console.log('No corporate data found');
        return null;
      }

      const corporate = corporateRes[0];
      return corporate;
    } catch (error) {
      console.error('Failed to fetch corporate data', error);
      throw error;
    }
  },

  getCorporateById: async (corporateId) => {
    try {
      const res = await fetch(`/api/corporate/${corporateId}`);
      if (!res.ok) {
        throw new Error('Failed to fetch corporate data');
      }

      const corporate = await res.json();
      return corporate;
    } catch (error) {
      console.error('Failed to fetch corporate data', error);
      throw error;
    }
  },

  refreshCorporate: async () => {
    try {
      const res = await fetch(`/api/corporate/`);

      if(!res.ok){
        throw new Error('Failed to refresh corporate data');
      }

      const corporateRes = await res.json();
      const currentCorporate = corporateRes[0];

      if (!currentCorporate.nextPeriod || !currentCorporate.refPeriod) {
        throw new Error('Invalid corporate data - missing required fields');
      }

      const newPeriodStart = currentCorporate.nextPeriod;
      const newPeriodEnd = format(
        addMonths(new Date(newPeriodStart), currentCorporate.refPeriod),
        'yyyy-MM-dd'
      );

      const newPeriod = {
        startPeriod: newPeriodStart,
        nextPeriod: newPeriodEnd
      };

      const response = await fetch(`/api/corporate/${currentCorporate.id}`, {
        method: "PATCH",
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newPeriod),
      });

      if (!response.ok) {
        throw new Error('Failed to refresh corporate data');
      }

      const updatedCorporate = await response.json();
      return updatedCorporate;
    } catch (error) {
      console.error('Failed to refresh corporate data', error);
      throw error;
    }
  },

  updatedCorporate: async (corporateId, updateData) => {
    try {
          const response = await fetch(`/api/corporate/${corporateId}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updateData),
          });

          if (!response.ok) {
            throw new Error(`Failed to update corporate data: ${response.statusText}`);
          }

          const updatedCorporate = await response.json();
          return updatedCorporate;
        } catch (error) {
          console.error("Error updating corporate data:", error);
          throw error;
        }
  }
};
